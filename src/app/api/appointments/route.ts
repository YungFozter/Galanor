import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { INITIAL_APPOINTMENTS } from "@/data/mockData";
import { Appointment } from "@/types/models";

function resolveDateString(dateStr?: string): string {
  if (!dateStr || dateStr.toLowerCase() === "hoy" || dateStr.toLowerCase() === "today") {
    return new Date().toISOString().split("T")[0];
  }
  if (dateStr.toLowerCase() === "mañana" || dateStr.toLowerCase() === "tomorrow") {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }
  return dateStr;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  // Strict multi-tenant security: always scope to authenticated tenant
  const tenantId = await getCurrentTenantId();
  const barberId = searchParams.get("barberId");
  const status = searchParams.get("status");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  if (!isDbConfigured) {
    let list = INITIAL_APPOINTMENTS.filter(
      (a) => !a.tenantId || a.tenantId === tenantId
    );
    if (barberId && barberId !== "all") {
      list = list.filter((a) => a.barberId === barberId);
    }
    if (status && status !== "all") {
      list = list.filter((a) => a.status === status);
    }
    if (startDate) {
      list = list.filter((a) => a.date >= startDate);
    }
    if (endDate) {
      list = list.filter((a) => a.date <= endDate);
    }
    return NextResponse.json(list);
  }

  try {
    const rows = await sql`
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
        a.origin,
        a.notes
      FROM appointments a
      LEFT JOIN services s ON a.service_id = s.id
      LEFT JOIN barbers b ON a.barber_id = b.id
      WHERE a.tenant_id = ${tenantId}
        AND (${!barberId || barberId === "all"} OR a.barber_id = ${barberId})
        AND (${!status || status === "all"} OR a.status = ${status})
        AND (${!startDate} OR a.date >= ${startDate})
        AND (${!endDate} OR a.date <= ${endDate})
      ORDER BY a.date ASC, a.time ASC, a.created_at DESC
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
      origin,
      notes,
    } = body;

    // Strict multi-tenancy: always use authenticated tenant
    const tenantId = await getCurrentTenantId();
    const appointmentId = id || `apt-${Date.now().toString().slice(-6)}`;
    const normalizedDate = resolveDateString(date);

    let serviceName = body.serviceName;
    let barberName = body.barberName;

    if (isDbConfigured) {
      await sql`
        INSERT INTO appointments (
          id, tenant_id, client_name, client_phone, client_email, service_id, barber_id, date, time, price, status, origin, notes
        ) VALUES (
          ${appointmentId}, ${tenantId}, ${clientName}, ${clientPhone}, ${clientEmail || null}, ${serviceId}, ${barberId}, ${normalizedDate}, ${time}, ${price}, ${status || "confirmed"}, ${origin || "web"}, ${notes || null}
        )
      `;

      // Fetch names if not present in payload
      if (!serviceName || !barberName) {
        try {
          const servRow = (await sql`SELECT name FROM services WHERE id = ${serviceId} LIMIT 1`) as unknown as Array<{ name: string }>;
          if (Array.isArray(servRow) && servRow[0]?.name) serviceName = servRow[0].name;
          const barbRow = (await sql`SELECT name FROM barbers WHERE id = ${barberId} LIMIT 1`) as unknown as Array<{ name: string }>;
          if (Array.isArray(barbRow) && barbRow[0]?.name) barberName = barbRow[0].name;
        } catch {}
      }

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
        clientEmail: clientEmail || undefined,
        serviceId,
        serviceName: serviceName || undefined,
        barberId,
        barberName: barberName || undefined,
        date: normalizedDate,
        time,
        price: Number(price) || 0,
        status: status || "confirmed",
        origin: body.origin || (clientPhone === "N/A" ? "walkin" : "web"),
        notes: notes || undefined,
      },
    });
  } catch (error) {
    console.error("Error saving appointment:", error);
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
      origin,
      notes,
    } = body;
    const tenantId = await getCurrentTenantId();

    if (!id) {
      return NextResponse.json(
        { error: "Falta parámetro requerido (id)" },
        { status: 400 }
      );
    }

    const normalizedDate = date !== undefined ? resolveDateString(date) : undefined;

    if (isDbConfigured) {
      if (
        clientName !== undefined ||
        serviceId !== undefined ||
        barberId !== undefined ||
        time !== undefined ||
        price !== undefined ||
        origin !== undefined ||
        notes !== undefined ||
        normalizedDate !== undefined
      ) {
        await sql`
          UPDATE appointments
          SET 
            client_name = COALESCE(${clientName}, client_name),
            client_phone = COALESCE(${clientPhone}, client_phone),
            client_email = COALESCE(${clientEmail}, client_email),
            service_id = COALESCE(${serviceId}, service_id),
            barber_id = COALESCE(${barberId}, barber_id),
            date = COALESCE(${normalizedDate}, date),
            time = COALESCE(${time}, time),
            price = COALESCE(${price}, price),
            status = COALESCE(${status}, status),
            origin = COALESCE(${origin}, origin),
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
      date: normalizedDate,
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

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id");
    if (!id) {
      try {
        const body = await request.json();
        id = body?.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json(
        { error: "Falta parámetro requerido (id)" },
        { status: 400 }
      );
    }

    const tenantId = await getCurrentTenantId();

    if (isDbConfigured) {
      await sql`
        DELETE FROM appointments
        WHERE id = ${id} AND tenant_id = ${tenantId}
      `;
    }

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    return NextResponse.json(
      { error: "Error al eliminar la cita" },
      { status: 500 }
    );
  }
}
