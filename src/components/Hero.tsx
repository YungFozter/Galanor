"use client";

import React, { useEffect, useRef, useState } from "react";
import { Star, ShieldCheck, Sparkles, ChevronRight, ArrowDown } from "lucide-react";

interface HeroProps {
  onOpenBooking: () => void;
}

export function Hero({ onOpenBooking }: HeroProps) {
  const [ratingCount, setRatingCount] = useState(0);
  const [percentCount, setPercentCount] = useState(0);
  const [hoursCount, setHoursCount] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  // 2A: Count-up metrics on mount
  useEffect(() => {
    const duration = 1250;
    const startTime = performance.now();

    let rafId: number;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setRatingCount(Number((4.98 * eased).toFixed(2)));
      setPercentCount(Math.round(100 * eased));
      setHoursCount(Math.round(24 * eased));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // S1: Apple-Style Bidirectional Scroll Depth Parallax
  useEffect(() => {
    let rafId: number;

    const updateParallax = () => {
      const scrollY = window.scrollY;
      const maxScroll = 600;
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      if (contentRef.current) {
        const scale = 1 - progress * 0.085;
        const translateY = scrollY * 0.22;
        const opacity = 1 - progress * 0.65;
        contentRef.current.style.transform = `translate3d(0, ${translateY.toFixed(
          1
        )}px, 0) scale(${scale.toFixed(3)})`;
        contentRef.current.style.opacity = opacity.toFixed(2);
      }

      if (glowRef.current) {
        const glowY = scrollY * 0.38;
        const glowScale = 1 + progress * 0.25;
        glowRef.current.style.transform = `translate3d(-50%, calc(-50% + ${glowY.toFixed(
          1
        )}px), 0) scale(${glowScale.toFixed(2)})`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      id="inicio"
      className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden"
    >
      {/* Background radial ambient warm glow with deep parallax */}
      <div
        ref={glowRef}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[360px] bg-gradient-to-tr from-[#d4af37]/15 to-[#f59e0b]/5 rounded-full blur-[120px] pointer-events-none will-change-transform"
      />

      <div
        ref={contentRef}
        style={{ transformOrigin: "center top" }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 will-change-transform"
      >
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Step 1: Subtle Tag / Badge */}
          <div
            style={{ animationDelay: "0ms" }}
            className="animate-hero-reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#f4d171] text-xs font-medium tracking-wider uppercase"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f59e0b]" />
            <span>Plataforma Líder de Barberías & Reservas Online</span>
          </div>

          {/* Step 2: Main Title with Liquid Gold Shimmer */}
          <h1
            style={{ animationDelay: "80ms" }}
            className="animate-hero-reveal text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-serif leading-[1.15]"
          >
            El arte de la precisión y el estilo{" "}
            <span className="gold-gradient-text">impecable.</span>
          </h1>

          {/* Step 3: Subtitle */}
          <p
            style={{ animationDelay: "160ms" }}
            className="animate-hero-reveal text-base sm:text-lg text-neutral-400 font-light leading-relaxed max-w-2xl mx-auto"
          >
            Galanor conecta a los clientes más exigentes con las mejores barberías de autor.
            Elige tu salón de confianza y reserva tu turno en menos de un minuto.
          </p>

          {/* Step 4: CTA Buttons */}
          <div
            style={{ animationDelay: "240ms" }}
            className="animate-hero-reveal pt-2 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5a93c] to-[#b48332] text-[#090a0f] font-bold text-base shadow-xl shadow-[#d4af37]/20 hover:shadow-[#d4af37]/35 hover:scale-[1.02] active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Reservar Mi Turno</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => {
                document.getElementById("barberias")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto px-7 py-4 rounded-xl border border-white/10 hover:border-white/25 bg-white/[0.03] hover:bg-white/[0.06] text-neutral-200 font-medium text-base active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Explorar Barberías</span>
              <ArrowDown className="w-4 h-4 text-[#f4d171] group-hover:translate-y-0.5 transition-transform" />
            </button>
          </div>

          {/* Step 5: Social Proof & Animated Count-Up Metrics */}
          <div
            style={{ animationDelay: "320ms" }}
            className="animate-hero-reveal pt-10 grid grid-cols-3 gap-4 border-t border-white/[0.08] max-w-xl mx-auto"
          >
            <div className="flex flex-col items-center">
              <div className="flex items-center text-[#f4d171] gap-1 font-bold text-xl sm:text-2xl tabular-nums">
                <span>{ratingCount.toFixed(2)}</span>
                <Star className="w-4 h-4 fill-[#f4d171]" />
              </div>
              <span className="text-xs text-neutral-400 mt-0.5">+500 reseñas reales</span>
            </div>

            <div className="flex flex-col items-center border-x border-white/[0.08]">
              <span className="font-bold text-xl sm:text-2xl text-white tabular-nums">
                {percentCount}%
              </span>
              <span className="text-xs text-neutral-400 mt-0.5">Reserva sin filas</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex items-center text-white gap-1 font-bold text-xl sm:text-2xl tabular-nums">
                <span>{hoursCount}/7</span>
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
