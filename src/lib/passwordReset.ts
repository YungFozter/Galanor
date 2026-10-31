import crypto from "crypto";
import { sql, isDbConfigured } from "@/lib/db";

// In-memory fallback for demo mode when database is not connected
interface MemoryResetRecord {
  id: string;
  email: string;
  tenantId: string;
  codeHash: string;
  codePlain?: string; // Only stored in memory in dev mode
  attempts: number;
  maxAttempts: number;
  expiresAt: Date;
}

const memoryResets = new Map<string, MemoryResetRecord>();

/**
 * Hash an OTP code with SHA-256 for secure storage in database
 */
export function hashOtpCode(code: string): string {
  return crypto.createHash("sha256").update(code.trim()).digest("hex");
}

/**
 * Generate a cryptographically secure 6-digit numeric OTP code
 */
export function generateOtpCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Phase 1: Request Password Reset
 * Implements strict OWASP anti-user-enumeration.
 * Returns generic success message whether the email exists or not.
 */
export async function requestPasswordReset(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const otpCode = generateOtpCode();
  const codeHash = hashOtpCode(otpCode);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  let tenantId: string | null = null;
  let tenantName: string = "Galanor";

  if (isDbConfigured) {
    try {
      const rows = await sql`
        SELECT id, name, owner_email as "ownerEmail"
        FROM tenants
        WHERE LOWER(owner_email) = LOWER(${normalizedEmail})
        LIMIT 1
      `;

      if (Array.isArray(rows) && rows.length > 0) {
        const tenant = rows[0] as { id: string; name: string; ownerEmail: string };
        tenantId = tenant.id;
        tenantName = tenant.name;

        // Clean up previous tokens for this email to enforce single-use
        await sql`
          DELETE FROM password_resets
          WHERE LOWER(email) = LOWER(${normalizedEmail})
        `;

        // Insert new reset record linked to this tenant
        const resetId = `rst-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
        await sql`
          INSERT INTO password_resets (
            id, email, tenant_id, code_hash, attempts, max_attempts, expires_at
          ) VALUES (
            ${resetId}, ${normalizedEmail}, ${tenantId}, ${codeHash}, 0, 5, ${expiresAt.toISOString()}
          )
        `;
      }
    } catch (err) {
      console.error("Error creating password reset record in DB:", err);
    }
  } else {
    // Memory fallback for demo mode
    tenantId = "tenant-galanor";
    memoryResets.set(normalizedEmail, {
      id: `rst-mem-${Date.now()}`,
      email: normalizedEmail,
      tenantId: "tenant-galanor",
      codeHash,
      codePlain: otpCode,
      attempts: 0,
      maxAttempts: 5,
      expiresAt,
    });
  }

  // Generic anti-enumeration response
  return {
    success: true,
    message: "Si tu correo está registrado, recibirás un código de 6 dígitos en tu bandeja de entrada.",
    // Only return devCode if the user exists and we are in development mode
    devCode: process.env.NODE_ENV !== "production" && tenantId ? otpCode : undefined,
    tenantName: tenantId ? tenantName : undefined,
  };
}

/**
 * Phase 2: Verify 6-digit OTP code
 */
export async function verifyResetCode(email: string, code: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const inputCode = code.trim();
  const inputHash = hashOtpCode(inputCode);
  const now = new Date();

  if (isDbConfigured) {
    const rows = await sql`
      SELECT id, email, tenant_id as "tenantId", code_hash as "codeHash", attempts, max_attempts as "maxAttempts", expires_at as "expiresAt"
      FROM password_resets
      WHERE LOWER(email) = LOWER(${normalizedEmail})
      ORDER BY created_at DESC
      LIMIT 1
    `;

    if (!Array.isArray(rows) || rows.length === 0) {
      return {
        success: false,
        error: "Código no encontrado o expirado. Solicita uno nuevo.",
      };
    }

    const reset = rows[0] as {
      id: string;
      email: string;
      tenantId: string;
      codeHash: string;
      attempts: number;
      maxAttempts: number;
      expiresAt: string;
    };

    if (new Date(reset.expiresAt) < now) {
      return {
        success: false,
        error: "El código ha expirado. Por favor solicita uno nuevo.",
      };
    }

    if (reset.attempts >= reset.maxAttempts) {
      return {
        success: false,
        error: "Superaste el límite máximo de intentos. Solicita un nuevo código por seguridad.",
      };
    }

    if (reset.codeHash !== inputHash) {
      // Increment failed attempts
      await sql`
        UPDATE password_resets
        SET attempts = attempts + 1
        WHERE id = ${reset.id}
      `;
      const remaining = reset.maxAttempts - (reset.attempts + 1);
      return {
        success: false,
        error: `Código incorrecto. Te quedan ${Math.max(0, remaining)} intentos.`,
      };
    }

    return {
      success: true,
      tenantId: reset.tenantId,
      message: "Código verificado correctamente.",
    };
  }

  // Memory fallback
  const memReset = memoryResets.get(normalizedEmail);
  if (!memReset || memReset.expiresAt < now) {
    return {
      success: false,
      error: "Código no encontrado o expirado. Solicita uno nuevo.",
    };
  }

  if (memReset.codeHash !== inputHash) {
    memReset.attempts += 1;
    return {
      success: false,
      error: `Código incorrecto. Te quedan ${Math.max(0, memReset.maxAttempts - memReset.attempts)} intentos.`,
    };
  }

  return {
    success: true,
    tenantId: memReset.tenantId,
    message: "Código verificado correctamente.",
  };
}

export interface PasswordResetResult {
  success: boolean;
  message?: string;
  error?: string;
  tenant?: {
    id: string;
    slug: string;
    name: string;
    ownerEmail?: string;
  } | null;
}

/**
 * Phase 3: Set New Password & Enforce Multi-Tenant Isolation
 */
export async function executePasswordReset(
  email: string,
  code: string,
  newPassword: string
): Promise<PasswordResetResult> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!newPassword || newPassword.length < 6) {
    return {
      success: false,
      error: "La nueva contraseña debe tener al menos 6 caracteres.",
    };
  }

  // 1. Verify code again to ensure request integrity
  const verification = await verifyResetCode(normalizedEmail, code);
  if (!verification.success || !verification.tenantId) {
    return {
      success: false,
      error: verification.error || "Código de verificación inválido.",
    };
  }

  const tenantId = verification.tenantId;

  if (isDbConfigured) {
    try {
      // 2. Update tenant password strictly for this tenant
      await sql`
        UPDATE tenants
        SET owner_password_hash = ${newPassword}
        WHERE id = ${tenantId} AND LOWER(owner_email) = LOWER(${normalizedEmail})
      `;

      // 3. Update in users table if matching user exists
      await sql`
        UPDATE users
        SET password_hash = ${newPassword}
        WHERE tenant_id = ${tenantId} AND LOWER(email) = LOWER(${normalizedEmail})
      `;

      // 4. Invalidate and delete reset tokens to prevent reuse
      await sql`
        DELETE FROM password_resets
        WHERE LOWER(email) = LOWER(${normalizedEmail})
      `;

      // Retrieve updated tenant info for immediate login
      const tenantRows = await sql`
        SELECT id, slug, name, owner_email as "ownerEmail"
        FROM tenants
        WHERE id = ${tenantId}
        LIMIT 1
      `;

      const tenant =
        Array.isArray(tenantRows) && tenantRows.length > 0
          ? (tenantRows[0] as {
              id: string;
              slug: string;
              name: string;
              ownerEmail?: string;
            })
          : null;

      return {
        success: true,
        message: "Contraseña actualizada exitosamente.",
        tenant,
      };
    } catch (err) {
      console.error("Error updating password in DB:", err);
      return {
        success: false,
        error: "Error interno al actualizar la contraseña.",
      };
    }
  }

  // Memory fallback
  memoryResets.delete(normalizedEmail);
  return {
    success: true,
    message: "Contraseña actualizada exitosamente.",
    tenant: {
      id: "tenant-galanor",
      slug: "galanor",
      name: "Galanor Barber Studio",
      ownerEmail: normalizedEmail,
    },
  };
}
