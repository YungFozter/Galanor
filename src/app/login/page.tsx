"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ForgotPasswordModal } from "@/components/ForgotPasswordModal";
import { startGlobalLoader, stopGlobalLoader } from "@/components/GlobalPageLoader";

const LOGIN_EMBERS = [
  { left: "8%", top: "82%", size: "w-1 h-1", delay: "0.2s", duration: "7.1s" },
  { left: "14%", top: "75%", size: "w-1.5 h-1.5", delay: "0s", duration: "6.8s" },
  { left: "18%", top: "28%", size: "w-1 h-1", delay: "2.6s", duration: "7.4s" },
  { left: "20%", top: "60%", size: "w-1 h-1", delay: "3.4s", duration: "7.7s" },
  { left: "24%", top: "38%", size: "w-1.5 h-1.5", delay: "1.4s", duration: "7.5s" },
  { left: "29%", top: "88%", size: "w-1 h-1", delay: "0.9s", duration: "6.2s" },
  { left: "34%", top: "82%", size: "w-1.5 h-1.5", delay: "2.2s", duration: "6.4s" },
  { left: "39%", top: "22%", size: "w-1 h-1", delay: "1.7s", duration: "8.0s" },
  { left: "44%", top: "90%", size: "w-1 h-1", delay: "3.1s", duration: "6.7s" },
  { left: "56%", top: "86%", size: "w-1.5 h-1.5", delay: "0.5s", duration: "7.3s" },
  { left: "61%", top: "24%", size: "w-1 h-1", delay: "2.4s", duration: "7.9s" },
  { left: "66%", top: "78%", size: "w-1.5 h-1.5", delay: "0.8s", duration: "7.2s" },
  { left: "71%", top: "52%", size: "w-1 h-1", delay: "3.8s", duration: "6.5s" },
  { left: "75%", top: "85%", size: "w-1 h-1", delay: "1.3s", duration: "7.6s" },
  { left: "78%", top: "42%", size: "w-1.5 h-1.5", delay: "1.9s", duration: "8.1s" },
  { left: "80%", top: "25%", size: "w-1.5 h-1.5", delay: "1.1s", duration: "6.6s" },
  { left: "85%", top: "68%", size: "w-1.5 h-1.5", delay: "2.9s", duration: "6.9s" },
  { left: "89%", top: "48%", size: "w-1 h-1", delay: "0.4s", duration: "7.8s" },
  { left: "92%", top: "76%", size: "w-1.5 h-1.5", delay: "2.1s", duration: "6.3s" },
  { left: "11%", top: "46%", size: "w-1.5 h-1.5", delay: "1.6s", duration: "7.0s" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const savedRemember = localStorage.getItem("galanor_remember_me");
        if (savedRemember === "true") {
          return localStorage.getItem("galanor_saved_email") || "admin@galanor.cl";
        } else if (savedRemember === "false") {
          return "";
        }
      } catch {}
    }
    return "admin@galanor.cl";
  });
  const [password, setPassword] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const savedRemember = localStorage.getItem("galanor_remember_me");
        if (savedRemember === "true") {
          return localStorage.getItem("galanor_saved_password") || "admin123";
        } else if (savedRemember === "false") {
          return "";
        }
      } catch {}
    }
    return "admin123";
  });
  const [rememberMe, setRememberMe] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const savedRemember = localStorage.getItem("galanor_remember_me");
        if (savedRemember === "false") return false;
      } catch {}
    }
    return true;
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const handleRememberChange = (checked: boolean) => {
    setRememberMe(checked);
    try {
      localStorage.setItem("galanor_remember_me", String(checked));
      if (!checked) {
        localStorage.removeItem("galanor_saved_email");
        localStorage.removeItem("galanor_saved_password");
      } else if (email) {
        localStorage.setItem("galanor_saved_email", email);
        if (password) localStorage.setItem("galanor_saved_password", password);
      }
    } catch {
      // Ignore storage access errors
    }
  };

  // Zero-rerender cursor spotlight ref
  const cursorSpotlightRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const spot = cursorSpotlightRef.current;
    if (!spot) return;
    spot.style.background = `radial-gradient(560px circle at ${e.clientX}px ${e.clientY}px, rgba(212, 162, 76, 0.11), transparent 70%)`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    startGlobalLoader("Accediendo al panel de tu barbería...");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await res.json();
      if (data.success) {
        // Pausa deliberada para apreciar la Línea Láser Dorada y la Cápsula Flotante (Emil Kowalski Design)
        await new Promise((resolve) => setTimeout(resolve, 1200));
        startGlobalLoader("Credenciales verificadas · Sincronizando barbería...");
        await new Promise((resolve) => setTimeout(resolve, 1400));

        try {
          if (rememberMe) {
            localStorage.setItem("galanor_remember_me", "true");
            localStorage.setItem("galanor_saved_email", email);
            localStorage.setItem("galanor_saved_password", password);
          } else {
            localStorage.setItem("galanor_remember_me", "false");
            localStorage.removeItem("galanor_saved_email");
            localStorage.removeItem("galanor_saved_password");
          }
        } catch {
          // Ignore storage access errors
        }
        router.push("/admin");
      } else {
        setErrorMsg(data.error || "Credenciales incorrectas");
        stopGlobalLoader();
      }
    } catch {
      setErrorMsg("Error de red. Intenta nuevamente.");
      stopGlobalLoader();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-[#090a0f] flex items-center justify-center p-4 relative overflow-hidden text-[#e5e1e4] select-none"
    >
      {/* LAYER 1: Architectural Micro-Grid with Radial Vignette Mask */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(212, 162, 76, 0.065) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(212, 162, 76, 0.065) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 68% 62% at 50% 50%, #000 25%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 62% at 50% 50%, #000 25%, transparent 82%)",
        }}
      />

      {/* LAYER 2: Interactive Cursor Spotlight Aura (Zero React Re-renders) */}
      <div
        ref={cursorSpotlightRef}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(560px circle at 50% 50%, rgba(212, 162, 76, 0.10), transparent 70%)",
        }}
      />

      {/* LAYER 3: Volumetric Top Light Cone & Ambient Core */}
      <div
        className="animate-pulse-ray pointer-events-none absolute -top-24 left-1/2 w-[760px] h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(243, 190, 101, 0.16) 0%, rgba(212, 162, 76, 0.05) 45%, transparent 75%)",
        }}
      />

      {/* LAYER 4: 3D Orbiting Atelier Filigree Rings Behind Card (Emil Kowalski 3D Transform Mastery) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Outer 3D Ring */}
        <div className="animate-orbit-cw absolute top-1/2 left-1/2 w-[560px] h-[560px] sm:w-[680px] sm:h-[680px] rounded-full border border-[#d4a24c]/20">
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#f3be65] shadow-[0_0_14px_#f3be65]" />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#ffb77b]/80 shadow-[0_0_10px_#ffb77b]" />
        </div>

        {/* Inner Counter-Rotating 3D Ring */}
        <div className="animate-orbit-ccw absolute top-1/2 left-1/2 w-[420px] h-[420px] sm:w-[510px] sm:h-[510px] rounded-full border border-dashed border-[#f3be65]/20">
          <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d4a24c] shadow-[0_0_12px_#d4a24c]" />
        </div>
      </div>

      {/* LAYER 5: Floating Gold Embers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {LOGIN_EMBERS.map((ember, i) => (
          <span
            key={i}
            style={{
              left: ember.left,
              top: ember.top,
              animationDelay: ember.delay,
              animationDuration: ember.duration,
            }}
            className={`animate-gold-ember absolute rounded-full bg-[#f3be65] shadow-[0_0_8px_#f3be65] ${ember.size}`}
          />
        ))}
      </div>

      {/* LAYER 6: Floating Background Telemetry Pills (Desktop) */}
      <div
        style={{ animationDelay: "0s" }}
        className="animate-float-badge pointer-events-none hidden lg:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#13151e]/80 border border-white/[0.07] backdrop-blur-md shadow-xl absolute left-10 xl:left-20 top-1/3"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
        <div>
          <p className="text-[11px] font-semibold text-white leading-tight">
            Sincronización Cloud Activa
          </p>
          <p className="text-[10px] text-[#9a9a9f]">Multi-Tenant Aislado</p>
        </div>
      </div>

      <div
        style={{ animationDelay: "1.6s" }}
        className="animate-float-badge pointer-events-none hidden lg:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#13151e]/80 border border-white/[0.07] backdrop-blur-md shadow-xl absolute right-10 xl:right-20 bottom-1/3"
      >
        <span className="material-symbols-outlined text-[#f3be65] text-[16px]">
          verified_user
        </span>
        <div>
          <p className="text-[11px] font-semibold text-white leading-tight">
            Acceso Encriptado BarberOS
          </p>
          <p className="text-[10px] text-[#9a9a9f]">Gestión en Bolivianos (Bs.)</p>
        </div>
      </div>

      {/* Top-Left Return to Platform Button */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#14151a]/90 hover:bg-[#1c1d24] border border-white/[0.08] hover:border-[#d4a24c]/40 text-xs font-medium text-[#d3c4b2] hover:text-[#f3be65] active:scale-[0.97] transition-[transform,border-color,color,background-color] duration-150 group"
        >
          <span className="material-symbols-outlined text-[16px] group-hover:-translate-x-0.5 transition-transform duration-150">
            arrow_back
          </span>
          <span>Volver a la Plataforma</span>
        </Link>
      </div>

      {/* Centered Login Card with Staggered Reveal & Specular Hairline */}
      <div className="animate-modal-pop w-full max-w-[440px] bg-[#14151a]/90 border border-white/[0.09] rounded-2xl p-7 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.85)] relative z-10 backdrop-blur-xl select-text overflow-hidden">
        {/* Top Specular Gold Hairline */}
        <div className="pointer-events-none absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-[#f3be65]/70 to-transparent" />

        {/* Header & Branding */}
        <header
          style={{ animationDelay: "40ms" }}
          className="animate-hero-reveal flex flex-col items-center text-center"
        >
          <div className="relative inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-[#0e0e10] border border-[#d4a24c]/35 overflow-hidden">
            <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <span
              className="material-symbols-outlined text-[#f3be65] text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              content_cut
            </span>
            <span className="font-display text-lg tracking-tight text-[#f5f5f5] font-semibold">
              BarberOS
            </span>
          </div>

          <p className="text-[11px] uppercase tracking-[0.16em] text-[#9a9a9f] mt-2 font-medium">
            El sistema de tu barbería
          </p>

          <h1 className="font-display text-2xl sm:text-[26px] font-semibold text-[#f5f5f5] mt-5 tracking-tight">
            Bienvenido de nuevo
          </h1>
          <p className="text-xs text-[#9a9a9f] mt-1 max-w-[320px]">
            Ingresá tus credenciales para acceder al panel de tu barbería.
          </p>
        </header>

        {errorMsg && (
          <div className="animate-modal-pop mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">
            {errorMsg}
          </div>
        )}

        {/* Form Fields */}
        <form
          onSubmit={handleSubmit}
          style={{ animationDelay: "110ms" }}
          className="animate-hero-reveal mt-6 space-y-4"
        >
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1.5 block font-medium">
              Correo electrónico
            </label>
            <div className="relative h-11 bg-[#0b0c10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-[border-color,box-shadow] duration-200 focus-within:border-[#d4a24c] focus-within:shadow-[0_0_14px_rgba(212,162,76,0.2)]">
              <span className="material-symbols-outlined text-[#9a9a9f] text-[18px] mr-2.5">
                mail
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@barberia.com"
                className="w-full bg-transparent border-0 p-0 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1.5 block font-medium">
              Contraseña
            </label>
            <div className="relative h-11 bg-[#0b0c10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-[border-color,box-shadow] duration-200 focus-within:border-[#d4a24c] focus-within:shadow-[0_0_14px_rgba(212,162,76,0.2)]">
              <span className="material-symbols-outlined text-[#9a9a9f] text-[18px] mr-2.5">
                lock
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent border-0 p-0 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[#9a9a9f] hover:text-[#f3be65] active:scale-90 transition-[transform,color] duration-150 ml-2 focus:outline-none flex items-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-[#c7c7cc] hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => handleRememberChange(e.target.checked)}
                className="w-4 h-4 rounded bg-[#0e0e10] border border-[#2a2a2e] text-[#d4a24c] accent-[#d4a24c] focus:ring-0 cursor-pointer"
              />
              <span>Recordarme</span>
            </label>
            <button
              type="button"
              onClick={() => setIsForgotModalOpen(true)}
              className="text-[#d4a24c] hover:text-[#f3be65] hover:underline font-medium transition-colors cursor-pointer focus:outline-none"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="relative overflow-hidden w-full h-12 rounded-xl bg-gradient-to-r from-[#f3be65] via-[#d4a24c] to-[#b87333] hover:brightness-110 active:scale-[0.97] transition-[transform,filter,box-shadow] duration-150 text-[#0e0e10] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/25 border border-[#f3be65]/40 mt-5 cursor-pointer disabled:opacity-50 group"
          >
            <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <span className="relative z-10">
              {loading ? "Accediendo..." : "Iniciar sesión"}
            </span>
            <span className="material-symbols-outlined text-[18px] relative z-10 group-hover:translate-x-0.5 transition-transform duration-150">
              arrow_forward
            </span>
          </button>
        </form>

        {/* Demo credentials hint */}
        <div
          style={{ animationDelay: "180ms" }}
          className="animate-hero-reveal mt-4 p-2.5 rounded-lg bg-[#0b0c10] border border-white/[0.06] text-center text-[11px] text-[#9a9a9f]"
        >
          <span>Demo de acceso: </span>
          <strong className="text-[#f3be65]">admin@galanor.cl</strong> / clave:{" "}
          <strong className="text-[#f3be65]">admin123</strong>
        </div>

        {/* Register Link */}
        <div
          style={{ animationDelay: "230ms" }}
          className="animate-hero-reveal text-center mt-6"
        >
          <p className="text-xs text-[#9a9a9f]">
            ¿No tenés cuenta?{" "}
            <Link
              href="/registro"
              className="text-[#f3be65] hover:underline font-semibold ml-1"
            >
              Crear cuenta
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal (OWASP Anti-Enumeration & Emil Kowalski Design) */}
      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        initialEmail={email}
      />
    </div>
  );
}
