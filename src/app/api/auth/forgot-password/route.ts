import { NextResponse } from "next/server";
import { requestPasswordReset } from "@/lib/passwordReset";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Debes ingresar un correo electrónico válido." },
        { status: 400 }
      );
    }

    const result = await requestPasswordReset(email);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error in forgot-password API:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Ocurrió un error al procesar tu solicitud. Intenta nuevamente.",
      },
      { status: 500 }
    );
  }
}

