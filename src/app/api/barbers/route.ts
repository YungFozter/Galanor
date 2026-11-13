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
        commission_rate as "commissionRate",
        phone,
        email,
        chair_id as "chairId",
        chair_id as "chairName",
        shift_type as "shiftType",
        shift_hours as "shiftHours",
        status,
        is_active as "isActive",
        schedule
      FROM barbers 
      WHERE tenant_id = ${tenantId}
      ORDER BY 
        CASE WHEN status = 'available' THEN 1
             WHEN status = 'busy' THEN 2
             WHEN status = 'away' THEN 3
             ELSE 4 END,
        rating DESC
    `;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(tenantId === "tenant-galanor" ? MOCK_BARBERS : []);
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
    const {
      name,
      role,
      experienceYears,
      specialties,
      bio,
      avatar,
      commissionRate,
      phone,
      email,
      chairId,
      status,
      shiftType,
      shiftHours,
    } = body;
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

    const finalStatus = status || "available";
    const finalCommission = commissionRate || 50;
    const finalSpecs = Array.isArray(specialties) && specialties.length > 0
      ? specialties
      : ["Fade de Precisión", "Estilismo Clásico"];

    if (isDbConfigured) {
      await sql`
        INSERT INTO barbers (
          id, tenant_id, name, role, experience_years, rating, review_count, 
          avatar, specialties, bio, commission_rate, phone, email, chair_id, status, is_active,
          shift_type, shift_hours
        ) VALUES (
          ${barberId}, ${tenantId}, ${name}, ${role}, ${experienceYears || 3}, 5.0, 0, 
          ${defaultAvatar}, ${finalSpecs}, ${bio || ""}, ${finalCommission}, 
          ${phone || ""}, ${email || ""}, ${chairId || "Silla Flotante"}, ${finalStatus}, true,
          ${shiftType || "full"}, ${shiftHours || "09:00 - 19:00"}
        )
      `;
    }

    const newBarber: Barber = {
      id: barberId,
      tenantId,
      name,
      role,
      experienceYears: experienceYears || 3,
      rating: 5.0,
      reviewCount: 0,
      avatar: defaultAvatar,
      specialties: finalSpecs,
      bio: bio || "",
      commissionRate: finalCommission,
      phone: phone || "",
      email: email || "",
      chairId: chairId || "Silla Flotante",
      chairName: chairId || "Silla Flotante",
      shiftType: shiftType || "full",
      shiftHours: shiftHours || "09:00 - 19:00",
      status: finalStatus,
      isActive: true,
    };

    return NextResponse.json({
      success: true,
      barber: newBarber,
    });
  } catch (error) {
    console.error("Error creating barber in Neon:", error);
    return NextResponse.json({ error: "Error al agregar barbero" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      name,
      role,
      experienceYears,
      specialties,
      bio,
      avatar,
      commissionRate,
      phone,
      email,
      chairId,
      status,
      isActive,
      shiftType,
      shiftHours,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "ID del barbero es requerido" }, { status: 400 });
    }

    if (isDbConfigured) {
      // Dynamic update fields
      if (status !== undefined) {
        await sql`UPDATE barbers SET status = ${status} WHERE id = ${id}`;
      }
      if (name !== undefined) {
        await sql`UPDATE barbers SET name = ${name} WHERE id = ${id}`;
      }
      if (role !== undefined) {
        await sql`UPDATE barbers SET role = ${role} WHERE id = ${id}`;
      }
      if (experienceYears !== undefined) {
        await sql`UPDATE barbers SET experience_years = ${experienceYears} WHERE id = ${id}`;
      }
      if (commissionRate !== undefined) {
        await sql`UPDATE barbers SET commission_rate = ${commissionRate} WHERE id = ${id}`;
      }
      if (phone !== undefined) {
        await sql`UPDATE barbers SET phone = ${phone} WHERE id = ${id}`;
      }
      if (email !== undefined) {
        await sql`UPDATE barbers SET email = ${email} WHERE id = ${id}`;
      }
      if (chairId !== undefined) {
        await sql`UPDATE barbers SET chair_id = ${chairId} WHERE id = ${id}`;
      }
      if (avatar !== undefined) {
        await sql`UPDATE barbers SET avatar = ${avatar} WHERE id = ${id}`;
      }
      if (bio !== undefined) {
        await sql`UPDATE barbers SET bio = ${bio} WHERE id = ${id}`;
      }
      if (specialties !== undefined && Array.isArray(specialties)) {
        await sql`UPDATE barbers SET specialties = ${specialties} WHERE id = ${id}`;
      }
      if (isActive !== undefined) {
        await sql`UPDATE barbers SET is_active = ${isActive} WHERE id = ${id}`;
      }
      if (shiftType !== undefined) {
        await sql`UPDATE barbers SET shift_type = ${shiftType} WHERE id = ${id}`;
      }
      if (shiftHours !== undefined) {
        await sql`UPDATE barbers SET shift_hours = ${shiftHours} WHERE id = ${id}`;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Barbero actualizado correctamente",
    });
  } catch (error) {
    console.error("Error updating barber in Neon:", error);
    return NextResponse.json({ error: "Error al actualizar barbero" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID del barbero es requerido" }, { status: 400 });
    }

    if (isDbConfigured) {
      // Soft-delete to preserve booking and invoice historical integrity
      await sql`UPDATE barbers SET is_active = false, status = 'off_duty' WHERE id = ${id}`;
    }

    return NextResponse.json({
      success: true,
      message: "Barbero dado de baja correctamente",
    });
  } catch (error) {
    console.error("Error deactivating barber in Neon:", error);
    return NextResponse.json({ error: "Error al dar de baja al barbero" }, { status: 500 });
  }
}
