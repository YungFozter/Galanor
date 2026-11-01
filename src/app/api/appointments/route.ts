import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { INITIAL_APPOINTMENTS } from "@/data/mockData";
import { Appointment } from "@/types/models";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tenantParam = searchParams.get("tenantId");
  const allTenants = searchParams.get("all") === "true";
  const tenantId = tenantParam || (await getCurrentTenantId());

  if (!isDbConfigured) {
    return NextResponse.json(INITIAL_APPOINTMENTS);
  }

  try {
    const rows = allTenants
      ? await sql`
          SELECT 
            a.id,
            a.tenant_id as "tenantId",
            a.client_name as "clientName",
            a.client_phone as "clientPhone",
            a.client_email as "clientEmail",
            a.service_id as "serviceId",
            s.name as "serviceName",
            a.barber_id as "barberId",
            b.name as "barberName",
            a.date,
            a.time,
            a.price,
            a.status,
            a.notes
          FROM appointments a
          LEFT JOIN services s ON a.service_id = s.id
          LEFT JOIN barbers b ON a.barber_id = b.id
          ORDER BY a.created_at DESC
        `
      : await sql`
          SELECT 
            a.id,
            a.tenant_id as "tenantId",
            a.client_name as "clientName",
            a.client_phone as "clientPhone",
            a.client_email as "clientEmail",
            a.service_id as "serviceId",
            s.name as "serviceName",
            a.barber_id as "barberId",
            b.name as "barberName",
            a.date,
            a.time,
            a.price,
            a.status,
            a.notes
          FROM appointments a
          LEFT JOIN services s ON a.service_id = s.id
          LEFT JOIN barbers b ON a.barber_id = b.id
          WHERE a.tenant_id = ${tenantId}
          ORDER BY a.created_at DESC
        `;

    if (!Array.isArray(rows)) {
      return NextResponse.json(INITIAL_APPOINTMENTS);
    }

    return NextResponse.json(rows as Appointment[]);
  } catch (error) {
    console.error("Error fetching appointments from Neon:", error);
    return NextResponse.json(INITIAL_APPOINTMENTS);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      clientName,
      clientPhone,
      clientEmail,
      serviceId,
      barberId,
      date,
      time,
      price,
      status,
      notes,
      tenantId: customTenantId,
    } = body;

    const tenantId = customTenantId || (await getCurrentTenantId());
    const appointmentId = id || `apt-${Date.now().toString().slice(-5)}`;

    if (isDbConfigured) {
      await sql`
        INSERT INTO appointments (
          id, tenant_id, client_name, client_phone, client_email, service_id, barber_id, date, time, price, status, notes
        ) VALUES (
          ${appointmentId}, ${tenantId}, ${clientName}, ${clientPhone}, ${clientEmail || null}, ${serviceId}, ${barberId}, ${date}, ${time}, ${price}, ${status || "confirmed"}, ${notes || null}
        )
      `;

      // Update or create client loyalty points in CRM
      try {
        await sql`
          INSERT INTO clients (id, tenant_id, name, phone, email, points, tier, total_visits, total_spent, last_visit)
          VALUES (
            ${`cli-${Date.now().toString(36)}`}, ${tenantId}, ${clientName}, ${clientPhone}, ${clientEmail || null}, 20, 'Bronce', 1, ${price}, NOW()
          )
          ON CONFLICT (tenant_id, phone) DO UPDATE SET
            total_visits = clients.total_visits + 1,
            total_spent = clients.total_spent + EXCLUDED.total_spent,
            points = clients.points + 20,
            last_visit = NOW()
        `;
      } catch (err) {
        console.warn("Client loyalty record update failed:", err);
      }
    }

    return NextResponse.json({
      success: true,
      appointment: {
        id: appointmentId,
        tenantId,
        clientName,
        clientPhone,
        serviceId,
        barberId,
        date,
        time,
        price,
        status: status || "confirmed",
      },
    });
  } catch (error) {
    console.error("Error saving appointment to Neon:", error);
    return NextResponse.json(
      { success: false, error: "No se pudo guardar la reserva" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      status,
      clientName,
      clientPhone,
      clientEmail,
      serviceId,
      barberId,
      date,
      time,
      price,
      notes,
    } = body;
    const tenantId = await getCurrentTenantId();

    if (!id) {
      return NextResponse.json(
        { error: "Falta parámetro requerido (id)" },
        { status: 400 }
      );
    }

    if (isDbConfigured) {
      if (
        clientName !== undefined ||
        serviceId !== undefined ||
        barberId !== undefined ||
        time !== undefined ||
        price !== undefined ||
        notes !== undefined ||
        date !== undefined
      ) {
        await sql`
          UPDATE appointments
          SET 
            client_name = COALESCE(${clientName}, client_name),
            client_phone = COALESCE(${clientPhone}, client_phone),
            client_email = COALESCE(${clientEmail}, client_email),
            service_id = COALESCE(${serviceId}, service_id),
            barber_id = COALESCE(${barberId}, barber_id),
            date = COALESCE(${date}, date),
            time = COALESCE(${time}, time),
            price = COALESCE(${price}, price),
            status = COALESCE(${status}, status),
            notes = COALESCE(${notes}, notes)
          WHERE id = ${id} AND tenant_id = ${tenantId}
        `;
      } else if (status) {
        await sql`
          UPDATE appointments
          SET status = ${status}
          WHERE id = ${id} AND tenant_id = ${tenantId}
        `;
      }
    }

    return NextResponse.json({
      success: true,
      id,
      status,
      clientName,
      clientPhone,
      serviceId,
      barberId,
      date,
      time,
      price,
      notes,
    });
  } catch (error) {
    console.error("Error updating appointment in Neon:", error);
    return NextResponse.json(
      { error: "Error al actualizar la reserva" },
      { status: 500 }
    );
  }
}
