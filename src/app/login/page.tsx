"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@galanor.cl");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/admin");
      } else {
        setErrorMsg(data.error || "Credenciales incorrectas");
      }
    } catch {
      setErrorMsg("Error de red. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] flex items-center justify-center p-4 relative overflow-hidden text-[#e5e1e4]">
      {/* Subtle ambient radial warm gold glow behind card */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(212,162,76,0.14)_0%,rgba(212,162,76,0.03)_50%,transparent_75%)] blur-3xl -z-10" />

      {/* Centered Login Card */}
      <div className="w-full max-w-[440px] bg-[#1a1a1d] border border-[#2a2a2e] ring-1 ring-white/5 rounded-2xl p-7 sm:p-9 shadow-2xl shadow-black/90 relative backdrop-blur-sm">
        {/* Header & Branding */}
        <header className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#131315] border border-[#2a2a2e]/80">
            <span
              className="material-symbols-outlined text-[#d4a24c] text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              content_cut
            </span>
            <span className="font-display text-lg tracking-tight text-[#f5f5f5] font-semibold">
              BarberOS
            </span>
          </div>

          <p className="text-[11px] uppercase tracking-[0.14em] text-[#9a9a9f] mt-2 font-medium">
            El sistema de tu barbería
          </p>

          <h1 className="font-display text-2xl font-semibold text-[#f5f5f5] mt-5 tracking-tight">
            Bienvenido de nuevo
          </h1>
          <p className="text-xs text-[#9a9a9f] mt-1 max-w-[320px]">
            Ingresá tus credenciales para acceder al sistema.
          </p>
        </header>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">
            {errorMsg}
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1.5 block font-medium">
              Correo electrónico
            </label>
            <div className="relative h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-all focus-within:border-[#d4a24c] focus-within:shadow-[0_0_12px_rgba(212,162,76,0.18)]">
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
            <div className="relative h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 flex items-center transition-all focus-within:border-[#d4a24c] focus-within:shadow-[0_0_12px_rgba(212,162,76,0.18)]">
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
                className="text-[#9a9a9f] hover:text-[#d4a24c] ml-2 focus:outline-none flex items-center"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-[#c7c7cc]">
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded bg-[#0e0e10] border border-[#2a2a2e] text-[#d4a24c] focus:ring-0"
              />
              <span>Recordarme</span>
            </label>
            <a href="#" className="text-[#d4a24c] hover:underline font-medium">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#b87333] hover:brightness-110 active:scale-[0.99] transition-all text-[#0e0e10] font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/20 border border-[#d4a24c]/40 mt-5 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? "Accediendo..." : "Iniciar sesión"}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-4 p-2.5 rounded-lg bg-[#131315] border border-[#2a2a2e] text-center text-[11px] text-[#9a9a9f]">
          <span>Demo de acceso: </span>
          <strong className="text-[#f3be65]">admin@galanor.cl</strong> / clave:{" "}
          <strong className="text-[#f3be65]">admin123</strong>
        </div>

        {/* Register Link */}
        <div className="text-center mt-6">
          <p className="text-xs text-[#9a9a9f]">
            ¿No tenés cuenta?{" "}
            <Link
              href="/registro"
              className="text-[#d4a24c] hover:underline font-medium ml-1"
            >
              Crear cuenta de administrador
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

