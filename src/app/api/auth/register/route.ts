import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql, isDbConfigured } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { barbershopName, ownerName, email, password, phone, address, city } =
      await request.json();

    if (!barbershopName || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Nombre de la barbería, correo y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    // Generate unique slug
    const baseSlug = barbershopName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const tenantId = `tenant-${Date.now().toString(36)}`;
    const slug = `${baseSlug}-${Math.floor(Math.random() * 899 + 100)}`;

    if (isDbConfigured) {
      // 1. Create tenant in Neon
      await sql`
        INSERT INTO tenants (
          id, slug, name, owner_email, owner_password_hash, phone, address, city, chairs_count
        ) VALUES (
          ${tenantId}, ${slug}, ${barbershopName}, ${email}, ${password}, ${phone || null}, ${address || null}, ${city || "Santiago"}, 4
        )
      `;

      // 2. Initialize default business hours
      const days = [
        { d: 1, n: "Lunes" },
        { d: 2, n: "Martes" },
        { d: 3, n: "Miércoles" },
        { d: 4, n: "Jueves" },
        { d: 5, n: "Viernes" },
        { d: 6, n: "Sábado" },
        { d: 0, n: "Domingo" },
      ];

      for (const day of days) {
        await sql`
          INSERT INTO business_hours (id, tenant_id, day_of_week, day_name, open_time, close_time, is_closed)
          VALUES (
            ${`bh-${tenantId}-${day.d}`}, ${tenantId}, ${day.d}, ${day.n}, '09:30', '20:00', ${day.d === 0}
          )
        `;
      }

      // 3. Initialize starter services
      await sql`
        INSERT INTO services (id, tenant_id, name, description, duration_minutes, price, category, popular)
        VALUES 
          (${`serv-${tenantId}-1`}, ${tenantId}, 'Corte Clásico', 'Corte personalizado a máquina y tijera con lavado.', 40, 15000, 'haircut', true),
          (${`serv-${tenantId}-2`}, ${tenantId}, 'Perfilado de Barba', 'Ritual de toallas calientes y afeitado tradicional a navaja.', 30, 12000, 'beard', true),
          (${`serv-${tenantId}-3`}, ${tenantId}, 'Combo Signature', 'Corte y barba completo con masaje capilar.', 60, 24000, 'combo', true)
      `;

      // 4. Initialize first barber (the owner)
      await sql`
        INSERT INTO barbers (id, tenant_id, name, role, experience_years, rating, review_count, avatar, specialties, bio)
        VALUES (
          ${`barb-${tenantId}-1`},
          ${tenantId},
          ${ownerName || barbershopName},
          'Master Barber / Dueño',
          5,
          5.0,
          0,
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          ARRAY['Corte Tradicional', 'Diseño de Barba'],
          'Fundador de la barbería.'
        )
      `;
    }

    // Set auth cookie
    const cookieStore = await cookies();
    cookieStore.set("galanor_tenant_id", tenantId, {
      path: "/",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({
      success: true,
      tenant: {
        id: tenantId,
        slug,
        name: barbershopName,
        ownerEmail: email,
      },
    });
  } catch (error) {
    console.error("Error in registration API:", error);
    return NextResponse.json(
      { success: false, error: "Error al registrar la barbería. Es posible que el correo ya esté en uso." },
      { status: 500 }
    );
  }
}

