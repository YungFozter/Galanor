"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { startGlobalLoader, stopGlobalLoader } from "@/components/GlobalPageLoader";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEmail?: string;
}

type Step = "EMAIL" | "OTP" | "NEW_PASSWORD" | "SUCCESS";

export function ForgotPasswordModal({
  isOpen,
  onClose,
  initialEmail = "",
}: ForgotPasswordModalProps) {
  const router = useRouter();

  // Multi-step state
  const [step, setStep] = useState<Step>("EMAIL");
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Status feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successInfo, setSuccessInfo] = useState<{
    message: string;
    devCode?: string;
    tenantName?: string;
  } | null>(null);

  // Resend cooldown timer
  const [resendCooldown, setResendCooldown] = useState(0);

  // OTP Input refs
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize or reset when modal opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setStep("EMAIL");
        setEmail(initialEmail || "");
        setOtpDigits(["", "", "", "", "", ""]);
        setNewPassword("");
        setConfirmPassword("");
        setErrorMsg("");
        setSuccessInfo(null);
        setResendCooldown(0);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialEmail]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !loading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onClose]);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Focus first OTP input when transitioning to OTP step
  useEffect(() => {
    if (step === "OTP") {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  if (!isOpen) return null;

  // STEP 1: Request OTP code via email
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setErrorMsg("Ingresa un correo electrónico válido.");
      return;
    }

    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessInfo({
          message: data.message,
          devCode: data.devCode,
          tenantName: data.tenantName,
        });
        setStep("OTP");
        setResendCooldown(60);
      } else {
        setErrorMsg(data.error || "No se pudo procesar la solicitud.");
      }
    } catch {
      setErrorMsg("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Handle OTP input typing, paste, and auto-advance
  const handleOtpChange = (index: number, val: string) => {
    const cleanVal = val.replace(/\D/g, "");
    if (!cleanVal) {
      const updated = [...otpDigits];
      updated[index] = "";
      setOtpDigits(updated);
      return;
    }

    // Single digit input
    const char = cleanVal.slice(-1);
    const updated = [...otpDigits];
    updated[index] = char;
    setOtpDigits(updated);

    // Auto-advance to next input
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const updated = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      updated[i] = pasted[i] || "";
    }
    setOtpDigits(updated);

    const focusIndex = Math.min(pasted.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = otpDigits.join("");
    if (fullCode.length !== 6) {
      setErrorMsg("Ingresa los 6 dígitos del código de verificación.");
      return;
    }

    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email,
          code: fullCode,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStep("NEW_PASSWORD");
      } else {
        setErrorMsg(data.error || "Código inválido o expirado.");
      }
    } catch {
      setErrorMsg("Error de conexión al verificar el código.");
    } finally {
      setLoading(false);
    }
  };

  // Re-request OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessInfo({
          message: data.message,
          devCode: data.devCode,
          tenantName: data.tenantName,
        });
        setResendCooldown(60);
      } else {
        setErrorMsg(data.error || "No se pudo reenviar el código.");
      }
    } catch {
      setErrorMsg("Error de conexión al reenviar código.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Submit new password & auto-login
  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg("La contraseña debe tener mínimo 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Las contraseñas no coinciden.");
      return;
    }

    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          email,
          code: otpDigits.join(""),
          newPassword,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStep("SUCCESS");
        startGlobalLoader("Iniciando sesión segura en tu barbería...");
        // Automatically redirect to the admin panel after celebration
        setTimeout(() => {
          onClose();
          router.push("/admin");
        }, 1600);
      } else {
        setErrorMsg(data.error || "No se pudo actualizar la contraseña.");
        stopGlobalLoader();
      }
    } catch {
      setErrorMsg("Error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  // Password strength calculator
  const calculateStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "bg-neutral-700" };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/\d/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: "Débil", color: "bg-red-500" };
    if (score <= 3) return { score: 2, label: "Aceptable", color: "bg-[#d4a24c]" };
    return { score: 3, label: "Fuerte", color: "bg-emerald-400" };
  };

  const strength = calculateStrength(newPassword);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 select-none">
      {/* Backdrop */}
      <div
        onClick={() => !loading && onClose()}
        className="animate-fade-in absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
      />

      {/* Modal Dialog Card */}
      <div
        role="dialog"
        aria-modal="true"
        className="animate-modal-pop relative w-full max-w-[460px] max-h-[92dvh] overflow-y-auto no-scrollbar bg-[#14151a] border border-white/[0.09] rounded-2xl p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.95)] z-10 backdrop-blur-2xl text-[#e5e1e4]"
      >
        {/* Top Gold Specular Accent Line */}
        <div className="pointer-events-none absolute top-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#f3be65]/70 to-transparent" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-neutral-400 hover:text-white flex items-center justify-center active:scale-90 transition-[transform,background-color,color] cursor-pointer"
          title="Cerrar"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>

        {/* STEP 1: EMAIL */}
        {step === "EMAIL" && (
          <div className="animate-step-slide space-y-5">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f3be65]/20 to-[#d4a24c]/5 border border-[#d4a24c]/30 flex items-center justify-center text-[#f3be65] shadow-lg shadow-[#d4a24c]/10 mb-3.5">
                <span className="material-symbols-outlined text-[24px]">
                  lock_reset
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                Recuperar Contraseña
              </h2>
              <p className="text-xs text-neutral-400 mt-1.5 max-w-[320px] leading-relaxed">
                Ingresa el correo electrónico asociado al dueño de tu barbería para enviarte un código de verificación.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-300 mb-1.5 block font-medium">
                  Correo Electrónico Registrado
                </label>
                <div className="relative h-11 bg-[#0b0c10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-[border-color,box-shadow] duration-200 focus-within:border-[#d4a24c] focus-within:shadow-[0_0_14px_rgba(212,162,76,0.2)]">
                  <span className="material-symbols-outlined text-neutral-500 text-[18px] mr-2.5">
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@barberia.bo"
                    className="w-full bg-transparent border-0 p-0 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none"
                  />
                </div>
              </div>

              {/* OWASP Anti-Enumeration Notice */}
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-start gap-2.5 text-[11px] text-neutral-400">
                <span className="material-symbols-outlined text-[#f3be65] text-[16px] shrink-0 mt-0.5">
                  security
                </span>
                <span>
                  Por seguridad y privacidad del sistema, nunca revelamos si un correo existe públicamente en la plataforma.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="relative overflow-hidden w-full h-11 sm:h-12 rounded-xl bg-gradient-to-r from-[#f3be65] via-[#d4a24c] to-[#b87333] hover:brightness-110 active:scale-[0.98] transition-all text-[#0e0e10] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/20 border border-[#f3be65]/40 cursor-pointer disabled:opacity-50"
              >
                <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                <span className="relative z-10">
                  {loading ? "Verificando..." : "Enviar Código de 6 Dígitos"}
                </span>
                <span className="material-symbols-outlined text-[18px] relative z-10">
                  arrow_forward
                </span>
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === "OTP" && (
          <div className="animate-step-slide space-y-5">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#d4a24c]/10 border border-[#d4a24c]/30 flex items-center justify-center text-[#f3be65] shadow-lg shadow-[#d4a24c]/10 mb-3.5">
                <span className="material-symbols-outlined text-[24px]">
                  pin
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                Verifica tu Identidad
              </h2>
              <p className="text-xs text-neutral-400 mt-1 max-w-[320px] leading-relaxed">
                Ingresa el código de 6 dígitos enviado a{" "}
                <span className="text-[#f3be65] font-semibold">{email}</span>.
              </p>
            </div>

            {/* Sandbox / Dev Mode Preview Helper */}
            {successInfo?.devCode && (
              <div className="p-3 rounded-xl bg-[#d4a24c]/10 border border-[#d4a24c]/30 flex items-center justify-between text-xs text-[#f4d171]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">
                    developer_mode
                  </span>
                  <span>Código de prueba (Sandbox):</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!successInfo.devCode) return;
                    const digits = successInfo.devCode.split("");
                    setOtpDigits(digits);
                    inputRefs.current[5]?.focus();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#d4a24c]/20 hover:bg-[#d4a24c]/40 font-mono font-bold tracking-widest text-white border border-[#d4a24c]/40 cursor-pointer active:scale-95 transition-transform"
                  title="Autocompletar código de prueba"
                >
                  {successInfo.devCode} (Rellenar)
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {/* 6-Digit Split Inputs */}
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-300 mb-2 block font-medium text-center">
                  Código de 6 dígitos
                </label>
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      onPaste={handleOtpPaste}
                      className="w-10 h-12 sm:w-12 sm:h-14 bg-[#0b0c10] border border-[#2a2a2e] focus:border-[#d4a24c] rounded-xl text-center font-mono text-lg sm:text-xl font-bold text-white focus:outline-none focus:shadow-[0_0_14px_rgba(212,162,76,0.25)] transition-[border-color,box-shadow]"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otpDigits.join("").length !== 6}
                className="relative overflow-hidden w-full h-11 sm:h-12 rounded-xl bg-gradient-to-r from-[#f3be65] via-[#d4a24c] to-[#b87333] hover:brightness-110 active:scale-[0.98] transition-all text-[#0e0e10] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/20 border border-[#f3be65]/40 cursor-pointer disabled:opacity-40"
              >
                <span className="relative z-10">
                  {loading ? "Validando código..." : "Verificar Código"}
                </span>
                <span className="material-symbols-outlined text-[18px] relative z-10">
                  check_circle
                </span>
              </button>

              {/* Resend & Change Email controls */}
              <div className="flex items-center justify-between text-xs pt-2 text-neutral-400">
                <button
                  type="button"
                  onClick={() => {
                    setStep("EMAIL");
                    setErrorMsg("");
                  }}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    arrow_back
                  </span>
                  <span>Cambiar correo</span>
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || loading}
                  className={`transition-colors font-medium cursor-pointer ${
                    resendCooldown > 0
                      ? "text-neutral-500 cursor-not-allowed"
                      : "text-[#f3be65] hover:underline"
                  }`}
                >
                  {resendCooldown > 0
                    ? `Reenviar en ${resendCooldown}s`
                    : "Reenviar código"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: SET NEW PASSWORD DIRECTLY */}
        {step === "NEW_PASSWORD" && (
          <div className="animate-step-slide space-y-5">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10 mb-3.5">
                <span className="material-symbols-outlined text-[24px]">
                  verified
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                Crea tu Nueva Contraseña
              </h2>
              <p className="text-xs text-neutral-400 mt-1 max-w-[320px] leading-relaxed">
                Código verificado. Ingresa una nueva contraseña segura para tu cuenta de dueño.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSetNewPassword} className="space-y-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-300 mb-1.5 block font-medium">
                  Nueva Contraseña
                </label>
                <div className="relative h-11 bg-[#0b0c10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-[border-color,box-shadow] duration-200 focus-within:border-[#d4a24c] focus-within:shadow-[0_0_14px_rgba(212,162,76,0.2)]">
                  <span className="material-symbols-outlined text-neutral-500 text-[18px] mr-2.5">
                    key
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoFocus
                    placeholder="Mínimo 6 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-transparent border-0 p-0 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-neutral-500 hover:text-[#f3be65] active:scale-90 transition-[transform,color] ml-2 focus:outline-none flex items-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {newPassword && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-neutral-800 rounded-full overflow-hidden flex gap-1">
                      <div
                        className={`h-full flex-1 rounded-full ${
                          strength.score >= 1 ? strength.color : "bg-neutral-800"
                        } transition-colors duration-300`}
                      />
                      <div
                        className={`h-full flex-1 rounded-full ${
                          strength.score >= 2 ? strength.color : "bg-neutral-800"
                        } transition-colors duration-300`}
                      />
                      <div
                        className={`h-full flex-1 rounded-full ${
                          strength.score >= 3 ? strength.color : "bg-neutral-800"
                        } transition-colors duration-300`}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-neutral-400 shrink-0">
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-300 mb-1.5 block font-medium">
                  Confirmar Contraseña
                </label>
                <div className="relative h-11 bg-[#0b0c10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-[border-color,box-shadow] duration-200 focus-within:border-[#d4a24c] focus-within:shadow-[0_0_14px_rgba(212,162,76,0.2)]">
                  <span className="material-symbols-outlined text-neutral-500 text-[18px] mr-2.5">
                    lock_check
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Repite la contraseña"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-transparent border-0 p-0 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="relative overflow-hidden w-full h-11 sm:h-12 rounded-xl bg-gradient-to-r from-[#f3be65] via-[#d4a24c] to-[#b87333] hover:brightness-110 active:scale-[0.98] transition-all text-[#0e0e10] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/20 border border-[#f3be65]/40 cursor-pointer disabled:opacity-50 mt-5"
              >
                <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                <span className="relative z-10">
                  {loading ? "Actualizando e ingresando..." : "Guardar e Iniciar Sesión"}
                </span>
                <span className="material-symbols-outlined text-[18px] relative z-10">
                  arrow_forward
                </span>
              </button>
            </form>
          </div>
        )}

        {/* STEP 4: CELEBRATION SUCCESS STATE */}
        {step === "SUCCESS" && (
          <div className="animate-step-slide py-6 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
              <span className="material-symbols-outlined text-[36px]">
                done_all
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                ¡Contraseña Actualizada!
              </h2>
              <p className="text-xs text-neutral-400 mt-1 max-w-[300px]">
                Tu acceso ha sido restablecido con éxito. Ingresando directamente al panel de tu barbería...
              </p>
            </div>
            <div className="w-6 h-6 border-2 border-[#d4a24c] border-t-transparent rounded-full animate-spin mt-2" />
          </div>
        )}
      </div>
    </div>
  );
}

