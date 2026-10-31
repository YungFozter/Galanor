import { NextResponse } from "next/server";
import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { MOCK_BARBERS } from "@/data/mockData";
import { Barber } from "@/types/models";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tenantParam = searchParams.get("tenantId");
  const tenantId = tenantParam || (await getCurrentTenantId());

  if (!isDbConfigured) {
    return NextResponse.json(MOCK_BARBERS);
  }

  try {
    const rows = await sql`
      SELECT 
        id, 
        tenant_id as "tenantId",
        name, 
        role, 
        experience_years as "experienceYears", 
        rating::float, 
        review_count as "reviewCount", 
        avatar, 
        specialties, 
        bio,
        commission_rate as "commissionRate"
      FROM barbers 
      WHERE tenant_id = ${tenantId}
      ORDER BY rating DESC
    `;

    if (!Array.isArray(rows)) {
      return NextResponse.json(tenantId === "tenant-galanor" ? MOCK_BARBERS : []);
    }

    if (rows.length === 0 && tenantId === "tenant-galanor") {
      return NextResponse.json(MOCK_BARBERS);
    }

    return NextResponse.json(rows as Barber[]);
  } catch (error) {
    console.error("Error fetching barbers from Neon:", error);
    return NextResponse.json(MOCK_BARBERS);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, role, experienceYears, specialties, bio, avatar, commissionRate } = body;
    const tenantId = await getCurrentTenantId();
    const barberId = `barb-${Date.now().toString(36)}`;

    if (!name || !role) {
      return NextResponse.json(
        { error: "Nombre y rol del barbero son requeridos" },
        { status: 400 }
      );
    }

    const defaultAvatar =
      avatar ||
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80";

    if (isDbConfigured) {
      await sql`
        INSERT INTO barbers (
          id, tenant_id, name, role, experience_years, rating, review_count, avatar, specialties, bio, commission_rate
        ) VALUES (
          ${barberId}, ${tenantId}, ${name}, ${role}, ${experienceYears || 2}, 5.0, 0, ${defaultAvatar}, ${specialties || ["Corte Clásico"]}, ${bio || ""}, ${commissionRate || 50}
        )
      `;
    }

    return NextResponse.json({
      success: true,
      barber: {
        id: barberId,
        tenantId,
        name,
        role,
        experienceYears,
        rating: 5.0,
        reviewCount: 0,
        avatar: defaultAvatar,
        specialties,
        bio,
        commissionRate,
      },
    });
  } catch (error) {
    console.error("Error creating barber in Neon:", error);
    return NextResponse.json({ error: "Error al agregar barbero" }, { status: 500 });
  }
}
