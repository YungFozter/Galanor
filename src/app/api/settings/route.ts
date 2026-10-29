import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { BusinessHour } from "@/types/models";

export async function GET() {
  const tenantId = await getCurrentTenantId();

  if (!isDbConfigured) {
    return NextResponse.json({
      tenant: {
        name: "Galanor Barber Studio",
        address: "Av. Apoquindo 4500, Local 12",
        phone: "+56 9 8452 1190",
        chairsCount: 5,
      },
      hours: [],
    });
  }

  try {
    const tenantRows = await sql`
      SELECT id, slug, name, phone, address, city, chairs_count as "chairsCount"
      FROM tenants
      WHERE id = ${tenantId} OR id = 'tenant-galanor'
      LIMIT 1
    `;

    const hourRows = await sql`
      SELECT 
        id, 
        day_of_week as "dayOfWeek", 
        day_name as "dayName", 
        open_time as "openTime", 
        close_time as "closeTime", 
        is_closed as "isClosed"
      FROM business_hours
      WHERE tenant_id = ${tenantId} OR tenant_id = 'tenant-galanor'
      ORDER BY 
        CASE WHEN day_of_week = 0 THEN 7 ELSE day_of_week END ASC
    `;

    return NextResponse.json({
      tenant: Array.isArray(tenantRows) && tenantRows[0] ? tenantRows[0] : null,
      hours: Array.isArray(hourRows) ? (hourRows as BusinessHour[]) : [],
    });
  } catch (error) {
    console.error("Error fetching settings from Neon:", error);
    return NextResponse.json({ error: "Error al obtener configuraciones" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { name, address, phone, chairsCount, hours } = body;
    const tenantId = await getCurrentTenantId();

    if (isDbConfigured) {
      if (name || address || phone || chairsCount) {
        await sql`
          UPDATE tenants
          SET 
            name = COALESCE(${name}, name),
            address = COALESCE(${address}, address),
            phone = COALESCE(${phone}, phone),
            chairs_count = COALESCE(${chairsCount}, chairs_count)
          WHERE id = ${tenantId}
        `;
      }

      if (Array.isArray(hours)) {
        for (const h of hours) {
          await sql`
            UPDATE business_hours
            SET 
              open_time = ${h.openTime},
              close_time = ${h.closeTime},
              is_closed = ${h.isClosed}
            WHERE id = ${h.id} AND tenant_id = ${tenantId}
          `;
        }
      }
    }

    return NextResponse.json({ success: true, message: "Ajustes guardados correctamente" });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Error al guardar ajustes" }, { status: 500 });
  }
}

