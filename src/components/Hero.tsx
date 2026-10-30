"use client";

import React from "react";
import { Star, ShieldCheck, Sparkles, ChevronRight, ArrowDown } from "lucide-react";

interface HeroProps {
  onOpenBooking: () => void;
}

export function Hero({ onOpenBooking }: HeroProps) {
  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
      {/* Background radial ambient warm glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#d4af37]/15 to-[#f59e0b]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Subtle Tag / Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#f4d171] text-xs font-medium tracking-wider uppercase animate-fade-in">
            <Sparkles className="w-3.5 h-3.5 text-[#f59e0b]" />
            <span>Plataforma Líder de Barberías & Reservas Online</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-serif leading-[1.15]">
            El arte de la precisión y el estilo{" "}
            <span className="gold-gradient-text">impecable.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-neutral-400 font-light leading-relaxed max-w-2xl mx-auto">
            Galanor conecta a los clientes más exigentes con las mejores barberías de autor.
            Elige tu salón de confianza y reserva tu turno en menos de un minuto.
          </p>

          {/* CTA Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5a93c] to-[#b48332] text-[#090a0f] font-bold text-base shadow-xl shadow-[#d4af37]/20 hover:shadow-[#d4af37]/35 hover:scale-[1.02] active:scale-[0.99] transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Reservar Mi Turno</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => {
                document.getElementById("barberias")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto px-7 py-4 rounded-xl border border-white/10 hover:border-white/20 bg-white/[0.03] hover:bg-white/[0.06] text-neutral-200 font-medium text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explorar Barberías</span>
              <ArrowDown className="w-4 h-4 text-[#f4d171]" />
            </button>
          </div>

          {/* Social Proof & Metrics */}
          <div className="pt-10 grid grid-cols-3 gap-4 border-t border-white/[0.08] max-w-xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="flex items-center text-[#f4d171] gap-1 font-bold text-xl sm:text-2xl">
                <span>4.98</span>
                <Star className="w-4 h-4 fill-[#f4d171]" />
              </div>
              <span className="text-xs text-neutral-400 mt-0.5">+500 reseñas reales</span>
            </div>

            <div className="flex flex-col items-center border-x border-white/[0.08]">
              <span className="font-bold text-xl sm:text-2xl text-white">100%</span>
              <span className="text-xs text-neutral-400 mt-0.5">Reserva sin filas</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex items-center text-white gap-1 font-bold text-xl sm:text-2xl">
                <span>24/7</span>
                <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
              </div>
              <span className="text-xs text-neutral-400 mt-0.5">Agenda en tiempo real</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
