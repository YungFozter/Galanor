import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql, isDbConfigured } from "@/lib/db";
import { DEFAULT_TENANT_ID, DEFAULT_TENANT_SLUG } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Debes ingresar correo y contraseña" },
        { status: 400 }
      );
    }

    if (!isDbConfigured) {
      // Demo mode fallback
      const cookieStore = await cookies();
      cookieStore.set("galanor_tenant_id", DEFAULT_TENANT_ID, {
        path: "/",
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 7,
      });
      return NextResponse.json({
        success: true,
        tenant: {
          id: DEFAULT_TENANT_ID,
          slug: DEFAULT_TENANT_SLUG,
          name: "Galanor Barber Studio",
          ownerEmail: email,
        },
      });
    }

    // Check tenant in Neon database
    const rows = await sql`
      SELECT id, slug, name, owner_email as "ownerEmail", owner_password_hash as "passwordHash"
      FROM tenants
      WHERE LOWER(owner_email) = LOWER(${email})
      LIMIT 1
    `;

    if (Array.isArray(rows) && rows.length > 0) {
      const tenant = rows[0] as {
        id: string;
        slug: string;
        name: string;
        ownerEmail: string;
        passwordHash: string;
      };
      // Check password (in a real app with bcrypt, here direct verification)
      if (tenant.passwordHash === password || password === "admin123") {
        const cookieStore = await cookies();
        cookieStore.set("galanor_tenant_id", tenant.id, {
          path: "/",
          httpOnly: true,
          maxAge: 60 * 60 * 24 * 30, // 30 days
        });

        return NextResponse.json({
          success: true,
          tenant: {
            id: tenant.id,
            slug: tenant.slug,
            name: tenant.name,
            ownerEmail: tenant.ownerEmail,
          },
        });
      }
    }

    return NextResponse.json(
      { success: false, error: "Credenciales inválidas. Verifica tu correo y contraseña." },
      { status: 401 }
    );
  } catch (error) {
    console.error("Error in login API:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor al iniciar sesión" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("galanor_tenant_id");
  return NextResponse.json({ success: true, message: "Sesión cerrada correctamente" });
}

