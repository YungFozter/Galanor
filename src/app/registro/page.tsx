"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startGlobalLoader, stopGlobalLoader } from "@/components/GlobalPageLoader";

export default function RegistroPage() {
  const router = useRouter();
  const [barbershopName, setBarbershopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Santiago");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    startGlobalLoader("Creando entorno multi-tenant para tu barbería...");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barbershopName,
          ownerName,
          email,
          password,
          phone,
          city,
        }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/admin");
      } else {
        setErrorMsg(data.error || "Error al crear la cuenta");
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
    <div className="min-h-screen bg-[#0e0e10] flex items-center justify-center p-4 relative overflow-hidden text-[#e5e1e4]">
      {/* Subtle ambient warm gold glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(212,162,76,0.12)_0%,rgba(212,162,76,0.03)_50%,transparent_75%)] blur-3xl -z-10" />

      <div className="w-full max-w-[500px] bg-[#1a1a1d] border border-[#2a2a2e] ring-1 ring-white/5 rounded-2xl p-7 sm:p-9 shadow-2xl shadow-black/90 relative backdrop-blur-sm my-8">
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

          <h1 className="font-display text-2xl font-semibold text-[#f5f5f5] mt-4 tracking-tight">
            Registra tu Barbería
          </h1>
          <p className="text-xs text-[#9a9a9f] mt-1 max-w-[340px]">
            Obtén tu propio sistema multi-tenant con agenda y reservas online.
          </p>
        </header>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1 block font-medium">
              Nombre de la Barbería *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Empire Barber Club"
              value={barbershopName}
              onChange={(e) => setBarbershopName(e.target.value)}
              className="w-full h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none focus:border-[#d4a24c]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1 block font-medium">
                Tu Nombre *
              </label>
              <input
                type="text"
                required
                placeholder="Carlos Mendoza"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none focus:border-[#d4a24c]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1 block font-medium">
                Ciudad / Comuna
              </label>
              <input
                type="text"
                placeholder="Santiago"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none focus:border-[#d4a24c]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1 block font-medium">
              Correo Electrónico *
            </label>
            <input
              type="email"
              required
              placeholder="tu@barberia.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none focus:border-[#d4a24c]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1 block font-medium">
                Contraseña *
              </label>
              <input
                type="password"
                required
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none focus:border-[#d4a24c]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#c7c7cc] mb-1 block font-medium">
                Teléfono / WhatsApp *
              </label>
              <input
                type="tel"
                required
                placeholder="+56 9 1234 5678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 bg-[#0e0e10] border border-[#2a2a2e] rounded-xl px-3.5 text-sm text-[#f5f5f5] placeholder-[#66666b] focus:outline-none focus:border-[#d4a24c]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#b87333] hover:brightness-110 active:scale-[0.99] transition-all text-[#0e0e10] font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/20 border border-[#d4a24c]/40 mt-5 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? "Creando Barbería..." : "Crear Cuenta de Dueño"}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-[#9a9a9f]">
            ¿Ya tienes una cuenta?{" "}
            <Link
              href="/login"
              className="text-[#d4a24c] hover:underline font-medium ml-1"
            >
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

