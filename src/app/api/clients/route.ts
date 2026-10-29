import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { Client } from "@/types/models";

export async function GET() {
  const tenantId = await getCurrentTenantId();

  if (!isDbConfigured) {
    return NextResponse.json([]);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        tenant_id as "tenantId",
        name, 
        phone, 
        email, 
        points, 
        tier, 
        total_visits as "totalVisits", 
        total_spent as "totalSpent", 
        last_visit as "lastVisit", 
        notes 
      FROM clients 
      WHERE tenant_id = ${tenantId} OR tenant_id = 'tenant-galanor'
      ORDER BY total_visits DESC
    `;

    if (!Array.isArray(rows)) {
      return NextResponse.json([]);
    }

    return NextResponse.json(rows as Client[]);
  } catch (error) {
    console.error("Error fetching clients from Neon:", error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, notes } = body;
    const tenantId = await getCurrentTenantId();
    const clientId = `cli-${Date.now().toString(36)}`;

    if (!name || !phone) {
      return NextResponse.json({ error: "Nombre y teléfono son requeridos" }, { status: 400 });
    }

    if (isDbConfigured) {
      await sql`
        INSERT INTO clients (
          id, tenant_id, name, phone, email, points, tier, total_visits, total_spent, notes
        ) VALUES (
          ${clientId}, ${tenantId}, ${name}, ${phone}, ${email || null}, 0, 'Bronce', 0, 0, ${notes || null}
        )
      `;
    }

    return NextResponse.json({
      success: true,
      client: { id: clientId, tenantId, name, phone, email, points: 0, tier: "Bronce" },
    });
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json({ error: "Error al registrar cliente" }, { status: 500 });
  }
}

