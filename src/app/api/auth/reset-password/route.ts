import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyResetCode, executePasswordReset } from "@/lib/passwordReset";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, code, newPassword } = body;

    if (!email || !code) {
      return NextResponse.json(
        { success: false, error: "Correo y código de verificación son requeridos." },
        { status: 400 }
      );
    }

    // Step 2 verification action: verify code validity before asking for new password
    if (action === "verify") {
      const verification = await verifyResetCode(email, code);
      if (!verification.success) {
        return NextResponse.json(verification, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: "Código verificado. Ahora puedes ingresar tu nueva contraseña.",
      });
    }

    // Step 3 set new password action
    if (action === "reset") {
      if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
        return NextResponse.json(
          { success: false, error: "La nueva contraseña debe tener mínimo 6 caracteres." },
          { status: 400 }
        );
      }

      const result = await executePasswordReset(email, code, newPassword);

      if (!result.success || !result.tenant) {
        return NextResponse.json(
          { success: false, error: result.error || "No se pudo actualizar la contraseña." },
          { status: 400 }
        );
      }

      // Establish secure authenticated session cookie
      const cookieStore = await cookies();
      const tenant = result.tenant;

      cookieStore.set("galanor_tenant_id", tenant.id, {
        path: "/",
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });

      return NextResponse.json({
        success: true,
        message: "Contraseña actualizada exitosamente. Iniciando sesión...",
        tenant: {
          id: tenant.id,
          slug: tenant.slug,
          name: tenant.name,
        },
      });
    }

    return NextResponse.json(
      { success: false, error: "Acción no soportada." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error in reset-password API:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Ocurrió un error inesperado al procesar el cambio de contraseña.",
      },
      { status: 500 }
    );
  }
}
