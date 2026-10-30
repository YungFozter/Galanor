"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Star,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  ArrowDown,
  Scissors,
} from "lucide-react";

interface HeroProps {
  onOpenBooking: () => void;
}

const ROTATING_WORDS = [
  "impecable.",
  "sin esperas.",
  "de autor.",
  "a tu medida.",
];

const GOLD_EMBERS = [
  { left: "12%", top: "68%", size: "w-1.5 h-1.5", delay: "0s", duration: "6.5s" },
  { left: "22%", top: "45%", size: "w-1 h-1", delay: "1.2s", duration: "7.8s" },
  { left: "31%", top: "75%", size: "w-1.5 h-1.5", delay: "2.4s", duration: "6.2s" },
  { left: "42%", top: "30%", size: "w-1 h-1", delay: "0.7s", duration: "8.4s" },
  { left: "58%", top: "72%", size: "w-1.5 h-1.5", delay: "1.9s", duration: "7.1s" },
  { left: "67%", top: "40%", size: "w-1 h-1", delay: "3.1s", duration: "6.9s" },
  { left: "78%", top: "65%", size: "w-1.5 h-1.5", delay: "0.4s", duration: "7.5s" },
  { left: "86%", top: "50%", size: "w-1 h-1", delay: "2.1s", duration: "8.2s" },
  { left: "18%", top: "28%", size: "w-1 h-1", delay: "3.6s", duration: "7.3s" },
  { left: "73%", top: "26%", size: "w-1.5 h-1.5", delay: "1.5s", duration: "6.8s" },
];

export function Hero({ onOpenBooking }: HeroProps) {
  const [ratingCount, setRatingCount] = useState(0);
  const [percentCount, setPercentCount] = useState(0);
  const [hoursCount, setHoursCount] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [activeMetric, setActiveMetric] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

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

  // H1: Kinetic Word Flip every 2.8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  // H5: Sequential Metric Highlight every 2.2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveMetric((prev) => (prev + 1) % 3);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  // S1: Lightweight Apple-Style Scroll Depth Parallax (Composite-only, gated at 650px)
  useEffect(() => {
    let ticking = false;

    const updateParallax = () => {
      const scrollY = window.scrollY;
      if (scrollY <= 650 && contentRef.current) {
        const progress = Math.min(Math.max(scrollY / 600, 0), 1);
        const scale = 1 - progress * 0.065;
        const translateY = scrollY * 0.16;
        const opacity = 1 - progress * 0.55;
        contentRef.current.style.transform = `translate3d(0, ${translateY.toFixed(
          1
        )}px, 0) scale(${scale.toFixed(3)})`;
        contentRef.current.style.opacity = opacity.toFixed(2);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking && window.scrollY <= 700) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="inicio"
      className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden"
    >
      {/* Zero-cost radial gradient glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[440px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.15) 0%, rgba(245, 158, 11, 0.04) 45%, transparent 72%)",
        }}
      />

      {/* H4: Floating Gold Embers in Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {GOLD_EMBERS.map((ember, idx) => (
          <span
            key={idx}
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

      {/* H2: Floating Glass Activity Pills (Desktop) */}
      <div className="pointer-events-none max-w-7xl mx-auto relative">
        {/* Left Floating Pill */}
        <div
          style={{ animationDelay: "0s" }}
          className="animate-float-badge hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#12151f]/85 border border-[#d4af37]/25 backdrop-blur-md shadow-xl absolute left-4 top-20 z-20"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
          </span>
          <div className="text-left">
            <p className="text-[11px] font-bold text-white leading-tight">
              Turno Confirmado
            </p>
            <p className="text-[10px] text-[#9c8f7e]">Atención sin filas</p>
          </div>
        </div>

        {/* Right Floating Pill */}
        <div
          style={{ animationDelay: "1.8s" }}
          className="animate-float-badge hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#12151f]/85 border border-[#d4af37]/25 backdrop-blur-md shadow-xl absolute right-4 top-28 z-20"
        >
          <div className="w-7 h-7 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/35 flex items-center justify-center text-[#f4d171]">
            <Scissors className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <p className="text-[11px] font-bold text-white leading-tight">
              Agenda Online 24/7
            </p>
            <p className="text-[10px] text-[#f3be65]">Reserva en 1 minuto</p>
          </div>
        </div>
      </div>

      <div
        ref={contentRef}
        style={{ transformOrigin: "center top" }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 will-change-[transform,opacity]"
      >
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Step 1: H3 Subtle Tag / Badge with Shimmer */}
          <div
            style={{ animationDelay: "0ms" }}
            className="animate-hero-reveal relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 text-[#f4d171] text-xs font-medium tracking-wider uppercase overflow-hidden"
          >
            <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Sparkles className="w-3.5 h-3.5 text-[#f59e0b] animate-pulse" />
            <span>Plataforma Líder de Barberías & Reservas Online</span>
          </div>

          {/* Step 2: Main Title with H1 Kinetic Word Flip + Liquid Gold Shimmer */}
          <h1
            style={{ animationDelay: "80ms" }}
            className="animate-hero-reveal text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-serif leading-[1.15]"
          >
            El arte de la precisión y el estilo{" "}
            <span
              key={ROTATING_WORDS[wordIndex]}
              className="gold-gradient-text animate-word-flip"
            >
              {ROTATING_WORDS[wordIndex]}
            </span>
          </h1>

          {/* Step 3: Subtitle */}
          <p
            style={{ animationDelay: "160ms" }}
            className="animate-hero-reveal text-base sm:text-lg text-neutral-400 font-light leading-relaxed max-w-2xl mx-auto"
          >
            Galanor conecta a los clientes más exigentes con las mejores barberías de autor.
            Elige tu salón de confianza y reserva tu turno en menos de un minuto.
          </p>

          {/* Step 4: CTA Buttons with H3 Periodic Mirror Shine Sweep */}
          <div
            style={{ animationDelay: "240ms" }}
            className="animate-hero-reveal pt-2 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onOpenBooking}
              className="relative overflow-hidden w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5a93c] to-[#b48332] text-[#090a0f] font-bold text-base shadow-xl shadow-[#d4af37]/20 hover:shadow-[#d4af37]/40 hover:scale-[1.02] active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer"
            >
              {/* H3: Automatic Diagonal Shine Sweep */}
              <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
              <span className="relative z-10">Reservar Mi Turno</span>
              <ChevronRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => {
                document.getElementById("barberias")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto px-7 py-4 rounded-xl border border-white/10 hover:border-[#d4af37]/40 bg-white/[0.03] hover:bg-white/[0.06] text-neutral-200 font-medium text-base active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Explorar Barberías</span>
              <ArrowDown className="w-4 h-4 text-[#f4d171] group-hover:translate-y-0.5 transition-transform" />
            </button>
          </div>

          {/* Step 5: H5 Sequential Pulse on the 3 Metrics */}
          <div
            style={{ animationDelay: "320ms" }}
            className="animate-hero-reveal pt-10 grid grid-cols-3 gap-4 border-t border-white/[0.08] max-w-xl mx-auto"
          >
            {/* Metric 0 */}
            <div
              className={`flex flex-col items-center p-2 rounded-xl transition-all duration-500 ${
                activeMetric === 0
                  ? "-translate-y-1 bg-[#d4af37]/[0.07]"
                  : "translate-y-0 bg-transparent"
              }`}
            >
              <div className="flex items-center text-[#f4d171] gap-1 font-bold text-xl sm:text-2xl tabular-nums">
                <span>{ratingCount.toFixed(2)}</span>
                <Star
                  className={`w-4 h-4 fill-[#f4d171] transition-transform duration-500 ${
                    activeMetric === 0 ? "scale-125 rotate-12" : "scale-100"
                  }`}
                />
              </div>
              <span className="text-xs text-neutral-400 mt-0.5">+500 reseñas reales</span>
            </div>

            {/* Metric 1 */}
            <div
              className={`flex flex-col items-center border-x border-white/[0.08] p-2 rounded-xl transition-all duration-500 ${
                activeMetric === 1
                  ? "-translate-y-1 bg-[#d4af37]/[0.07]"
                  : "translate-y-0 bg-transparent"
              }`}
            >
              <span
                className={`font-bold text-xl sm:text-2xl tabular-nums transition-colors duration-500 ${
                  activeMetric === 1 ? "text-[#f3be65]" : "text-white"
                }`}
              >
                {percentCount}%
              </span>
              <span className="text-xs text-neutral-400 mt-0.5">Reserva sin filas</span>
            </div>

            {/* Metric 2 */}
            <div
              className={`flex flex-col items-center p-2 rounded-xl transition-all duration-500 ${
                activeMetric === 2
                  ? "-translate-y-1 bg-[#d4af37]/[0.07]"
                  : "translate-y-0 bg-transparent"
              }`}
            >
              <div
                className={`flex items-center gap-1 font-bold text-xl sm:text-2xl tabular-nums transition-colors duration-500 ${
                  activeMetric === 2 ? "text-[#f3be65]" : "text-white"
                }`}
              >
                <span>{hoursCount}/7</span>
                <ShieldCheck
                  className={`w-4 h-4 text-[#d4af37] transition-transform duration-500 ${
                    activeMetric === 2 ? "scale-125" : "scale-100"
                  }`}
                />
              </div>
              <span className="text-xs text-neutral-400 mt-0.5">Agenda en tiempo real</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
