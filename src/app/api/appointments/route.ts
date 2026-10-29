import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { INITIAL_APPOINTMENTS } from "@/data/mockData";
import { Appointment } from "@/types/barbershop";


export async function GET() {
  if (!isDbConfigured) {
    return NextResponse.json(INITIAL_APPOINTMENTS);
  }

  try {
    const rows = await sql`
      SELECT 
        a.id,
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
        a.status
      FROM appointments a
      LEFT JOIN services s ON a.service_id = s.id
      LEFT JOIN barbers b ON a.barber_id = b.id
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
    } = body;

    const appointmentId = id || `apt-${Date.now().toString().slice(-4)}`;

    if (isDbConfigured) {
      await sql`
        INSERT INTO appointments (
          id, client_name, client_phone, client_email, service_id, barber_id, date, time, price, status, notes
        ) VALUES (
          ${appointmentId}, ${clientName}, ${clientPhone}, ${clientEmail || null}, ${serviceId}, ${barberId}, ${date}, ${time}, ${price}, ${status || "confirmed"}, ${notes || null}
        )
      `;
    }

    return NextResponse.json({
      success: true,
      appointment: {
        id: appointmentId,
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
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "Faltan parámetros requeridos (id, status)" },
        { status: 400 }
      );
    }

    if (isDbConfigured) {
      await sql`
        UPDATE appointments
        SET status = ${status}
        WHERE id = ${id}
      `;
    }

    return NextResponse.json({ success: true, id, status });
  } catch (error) {
    console.error("Error updating appointment status in Neon:", error);
    return NextResponse.json(
      { error: "Error al actualizar el estado de la reserva" },
      { status: 500 }
    );
  }
}

