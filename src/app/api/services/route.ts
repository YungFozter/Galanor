import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { MOCK_SERVICES } from "@/data/mockData";
import { Service } from "@/types/models";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tenantParam = searchParams.get("tenantId");
  const tenantId = tenantParam || (await getCurrentTenantId());

  if (!isDbConfigured) {
    return NextResponse.json(MOCK_SERVICES);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        tenant_id as "tenantId",
        name, 
        description, 
        duration_minutes as "durationMinutes", 
        price, 
        category, 
        popular 
      FROM services 
      WHERE tenant_id = ${tenantId}
      ORDER BY price ASC
    `;

    if (!Array.isArray(rows)) {
      return NextResponse.json(tenantId === "tenant-galanor" ? MOCK_SERVICES : []);
    }

    if (rows.length === 0 && tenantId === "tenant-galanor") {
      return NextResponse.json(MOCK_SERVICES);
    }

    return NextResponse.json(rows as Service[]);
  } catch (error) {
    console.error("Error fetching services from Neon:", error);
    return NextResponse.json(MOCK_SERVICES);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, durationMinutes, price, category, popular } = body;
    const tenantId = await getCurrentTenantId();
    const serviceId = `serv-${Date.now().toString(36)}`;

    if (!name || !price) {
      return NextResponse.json(
        { error: "Nombre y precio del servicio son obligatorios" },
        { status: 400 }
      );
    }

    if (isDbConfigured) {
      await sql`
        INSERT INTO services (
          id, tenant_id, name, description, duration_minutes, price, category, popular
        ) VALUES (
          ${serviceId}, ${tenantId}, ${name}, ${description || ""}, ${durationMinutes || 30}, ${price}, ${category || "haircut"}, ${popular || false}
        )
      `;
    }

    return NextResponse.json({
      success: true,
      service: {
        id: serviceId,
        tenantId,
        name,
        description,
        durationMinutes,
        price,
        category,
        popular,
      },
    });
  } catch (error) {
    console.error("Error creating service in Neon:", error);
    return NextResponse.json({ error: "Error al crear el servicio" }, { status: 500 });
  }
}
