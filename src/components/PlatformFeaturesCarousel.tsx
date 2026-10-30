"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Wallet,
  Award,
  Users,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  QrCode,
  TrendingUp,
  Clock,
} from "lucide-react";

interface FeatureSlide {
  id: string;
  step: string;
  tabLabel: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  icon: React.ElementType;
  metricLabel: string;
  metricValue: string;
}

const FEATURE_SLIDES: FeatureSlide[] = [
  {
    id: "agenda",
    step: "01",
    tabLabel: "Agenda 24/7",
    badge: "Módulo 01 • Sincronización en Tiempo Real",
    title: "Agenda Inteligente & Portal de Reservas sin Filas",
    description:
      "Tus clientes eligen servicio, barbero y horario desde su celular en menos de 60 segundos. El sistema bloquea automáticamente el horario y evita cruces de turnos.",
    highlights: [
      "Portal web propio para cada barbería (/[tu-barberia]/reservar)",
      "Consulta y cancelación de citas por celular sin crear contraseñas",
      "Asignación inteligente por sillón y maestro barbero",
    ],
    icon: Calendar,
    metricLabel: "Tiempo promedio de reserva",
    metricValue: "45 seg",
  },
  {
    id: "pos",
    step: "02",
    tabLabel: "Caja & POS (Bs.)",
    badge: "Módulo 02 • Control Financiero en Bolivianos",
    title: "Punto de Venta, Cierre de Caja y Comisiones Automáticas",
    description:
      "Registra cada servicio cobrado en Efectivo (Bs.), QR Simple Bolivia o transferencia. Calcula al instante cuánto corresponde a cada barbero y cuánto queda neto para el salón.",
    highlights: [
      "Soporte nativo para pagos con QR Simple y Efectivo en Bs.",
      "Cálculo automático de comisiones por porcentaje configurable",
      "Historial de transacciones y arqueo diario sin hojas de cálculo",
    ],
    icon: Wallet,
    metricLabel: "Precisión en cierres de caja",
    metricValue: "100% Exacto",
  },
  {
    id: "crm",
    step: "03",
    tabLabel: "Fidelización CRM",
    badge: "Módulo 03 • Retención de Clientes",
    title: "CRM de Clientes y Club de Fidelidad por Niveles",
    description:
      "Conoce quiénes son tus clientes más leales, qué corte prefieren, cada cuántos días regresan y prémialos automáticamente con puntos acumulables en cada visita.",
    highlights: [
      "Niveles automáticos: Bronce, Plata, Oro y VIP",
      "Ficha técnica con notas de estilo y productos preferidos",
      "Incremento comprobado en la frecuencia de retorno mensual",
    ],
    icon: Award,
    metricLabel: "Retención de clientes VIP",
    metricValue: "+38% Retorno",
  },
  {
    id: "equipo",
    step: "04",
    tabLabel: "Equipo & Sillones",
    badge: "Módulo 04 • Gestión Multi-Barbero",
    title: "Control de Sillones, Staff y Aislamiento Multi-Tenant",
    description:
      "Administra la disponibilidad de cada sillón en vivo, configura las especialidades de tu equipo y mantén los datos de tu barbería 100% privados e independientes.",
    highlights: [
      "Monitoreo en vivo: sillones ocupados, libres o en descanso",
      "Perfiles individuales con foto, rol, rating y especialidades",
      "Arquitectura Multi-Tenant: cada dueño gestiona solo su salón",
    ],
    icon: Users,
    metricLabel: "Optimización de ocupación",
    metricValue: "Sillones Activos",
  },
  {
    id: "reportes",
    step: "05",
    tabLabel: "Analítica & KPIs",
    badge: "Módulo 05 • Decisiones con Datos Reales",
    title: "Reportes de Ingresos, Horas Pico y Servicios Estrella",
    description:
      "Visualiza en tiempo real qué horarios tienen mayor demanda, cuáles son tus rituales más rentables y cómo evolucionan tus ingresos semana a semana en Bolivianos.",
    highlights: [
      "Mapa de calor de horas pico y demanda por día",
      "Ranking de servicios más solicitados y ticket promedio en Bs.",
      "Métricas listas para impulsar el crecimiento de tu barbería",
    ],
    icon: BarChart3,
    metricLabel: "Visibilidad del negocio",
    metricValue: "Tiempo Real",
  },
];

const AUTOPLAY_MS = 5500;

export function PlatformFeaturesCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Touch drag / swipe tracking (Emil Kowalski velocity dismissal pattern)
  const dragStartX = useRef<number | null>(null);
  const dragStartTime = useRef<number>(0);

  const changeSlide = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeIndex) return;
      setIsTransitioning(true);
      setTimeout(() => {
        setActiveIndex(nextIndex);
        setIsTransitioning(false);
      }, 150);
    },
    [activeIndex]
  );

  const handleNext = useCallback(() => {
    changeSlide((activeIndex + 1) % FEATURE_SLIDES.length);
  }, [activeIndex, changeSlide]);

  const handlePrev = useCallback(() => {
    changeSlide(
      (activeIndex - 1 + FEATURE_SLIDES.length) % FEATURE_SLIDES.length
    );
  }, [activeIndex, changeSlide]);

  // Auto-advance timer (pauses invisibly when user hovers, touches, or tab is hidden)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      if (!document.hidden) {
        handleNext();
      }
    }, AUTOPLAY_MS);

    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

  // Touch gesture handlers with velocity check (velocity > 0.11 triggers slide change)
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    dragStartX.current = e.touches[0].clientX;
    dragStartTime.current = performance.now();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (dragStartX.current === null) return;
    const endX = e.changedTouches[0].clientX;
    const deltaX = endX - dragStartX.current;
    const elapsed = Math.max(performance.now() - dragStartTime.current, 1);
    const velocity = Math.abs(deltaX) / elapsed;

    if (Math.abs(deltaX) > 45 || velocity > 0.15) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }

    dragStartX.current = null;
    setTimeout(() => setIsPaused(false), 1200);
  };

  const currentSlide = FEATURE_SLIDES[activeIndex];
  const SlideIcon = currentSlide.icon;

  return (
    <section
      id="funcionalidades"
      className="py-20 sm:py-24 relative overflow-hidden"
    >
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[380px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(212, 162, 76, 0.09) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tecnología Galanor BarberOS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Todo lo que impulsa a una barbería moderna
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base mt-3">
            Explora los módulos interactivos que conectan a los clientes con los mejores salones y automatizan la gestión diaria en Bolivianos (Bs.).
          </p>
        </div>

        {/* Interactive Module Selector Tabs (Responsive Scrollable on Mobile, Grid on Desktop) */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible"
        >
          {FEATURE_SLIDES.map((slide, idx) => {
            const Icon = slide.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                onClick={() => changeSlide(idx)}
                className={`relative overflow-hidden shrink-0 sm:shrink px-4 py-3 rounded-xl border text-left active:scale-[0.97] transition-[transform,border-color,background-color] duration-200 cursor-pointer group ${
                  isActive
                    ? "bg-[#171923] border-[#d4af37]/50 shadow-lg shadow-black/40"
                    : "bg-[#101219]/80 border-white/[0.06] hover:border-white/15 hover:bg-[#141720]"
                }`}
              >
                {/* Bottom progress bar on active tab */}
                {isActive && (
                  <span
                    key={`${slide.id}-${ isPaused ? "paused" : "playing" }`}
                    style={{
                      animation: isPaused
                        ? "none"
                        : `carouselProgress ${AUTOPLAY_MS}ms linear forwards`,
                    }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#d4af37] via-[#f3be65] to-[#fff3d1] origin-left"
                  />
                )}

                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[10px] font-mono font-bold tracking-wider ${
                      isActive ? "text-[#f3be65]" : "text-neutral-500"
                    }`}
                  >
                    {slide.step}
                  </span>
                  <Icon
                    className={`w-4 h-4 transition-colors duration-200 ${
                      isActive
                        ? "text-[#f3be65]"
                        : "text-neutral-500 group-hover:text-neutral-300"
                    }`}
                  />
                </div>
                <p
                  className={`text-xs font-semibold truncate transition-colors duration-200 ${
                    isActive
                      ? "text-white"
                      : "text-neutral-400 group-hover:text-neutral-200"
                  }`}
                >
                  {slide.tabLabel}
                </p>
              </button>
            );
          })}
        </div>

        {/* Main Carousel Stage (Supports Touch Swipe + Hover Pause + Blur-Bridged Crossfade) */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative rounded-2xl bg-[#11141c] border border-white/[0.08] shadow-2xl shadow-black/80 overflow-hidden"
        >
          {/* Top specular hairline */}
          <div className="pointer-events-none absolute top-0 left-10 right-10 h-[1.5px] bg-gradient-to-r from-transparent via-[#f3be65]/60 to-transparent" />

          {/* Slide Body with Emil Kowalski Blur-Bridged Crossfade */}
          <div
            style={{
              opacity: isTransitioning ? 0.35 : 1,
              transform: isTransitioning
                ? "scale(0.985) translateY(4px)"
                : "scale(1) translateY(0px)",
              filter: isTransitioning ? "blur(2.5px)" : "blur(0px)",
              transition:
                "opacity 220ms cubic-bezier(0.23, 1, 0.32, 1), transform 220ms cubic-bezier(0.23, 1, 0.32, 1), filter 220ms ease",
            }}
            className="p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          >
            {/* Left Column: Feature Details & Highlights (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#f3be65] text-[11px] font-semibold">
                <SlideIcon className="w-3.5 h-3.5" />
                <span>{currentSlide.badge}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white leading-tight">
                {currentSlide.title}
              </h3>

              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                {currentSlide.description}
              </p>

              {/* Key Feature Bullets */}
              <ul className="space-y-2.5 pt-1">
                {currentSlide.highlights.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#f3be65] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Bottom Actions & Metric Pill */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <div className="px-3.5 py-2 rounded-xl bg-[#0b0d13] border border-white/[0.06]">
                    <span className="block text-[10px] uppercase tracking-wider text-neutral-400">
                      {currentSlide.metricLabel}
                    </span>
                    <span className="text-sm font-bold text-[#f3be65]">
                      {currentSlide.metricValue}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    href="/registro"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b48332] text-[#090a0f] font-bold text-xs active:scale-[0.97] transition-transform duration-150 hover:brightness-110"
                  >
                    Registrar mi Barbería
                  </Link>
                  <Link
                    href="/login"
                    className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-neutral-200 active:scale-[0.97] transition-all duration-150"
                  >
                    Probar Demo
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive UI Mockup for each Module (5 cols) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#0b0d13] border border-white/[0.08] p-5 shadow-inner relative overflow-hidden">
                {/* Window Header Dots */}
                <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/[0.06]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#9c8f7e]">
                    BarberOS • Vista en Vivo
                  </span>
                </div>

                {/* Dynamic Preview Content per Slide */}
                {activeIndex === 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span>Agenda de Hoy</span>
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Sincronizado
                      </span>
                    </div>
                    {[
                      { time: "10:00", client: "Carlos M.", service: "Fade + Barba", price: "Bs. 85,00", state: "Confirmado" },
                      { time: "11:00", client: "Rodrigo V.", service: "Corte de Autor", price: "Bs. 60,00", state: "En Sillón 01" },
                      { time: "12:00", client: "Disponible", service: "Reserva Online Abierta", price: "Bs. —", state: "Libre" },
                    ].map((slot, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#131620] border border-white/[0.05] flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-bold text-[#f3be65] bg-[#f3be65]/10 px-2 py-1 rounded-lg">
                            {slot.time}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-white">{slot.client}</p>
                            <p className="text-[11px] text-neutral-400">{slot.service}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-white">{slot.price}</p>
                          <span className="text-[10px] text-emerald-400">{slot.state}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeIndex === 1 && (
                  <div className="space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#d4af37]/15 to-transparent border border-[#d4af37]/30 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#d3c4b2]">
                          Recaudación del Día
                        </span>
                        <p className="text-xl font-bold text-white mt-0.5">Bs. 1.640,00</p>
                      </div>
                      <QrCode className="w-8 h-8 text-[#f3be65]" />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-[#131620] border border-white/[0.05]">
                        <span className="text-[10px] text-neutral-400">QR Simple Bolivia</span>
                        <p className="text-sm font-bold text-[#f3be65] mt-0.5">Bs. 1.020,00</p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#131620] border border-white/[0.05]">
                        <span className="text-[10px] text-neutral-400">Efectivo en Caja</span>
                        <p className="text-sm font-bold text-emerald-400 mt-0.5">Bs. 620,00</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#131620] border border-white/[0.05] flex items-center justify-between text-xs">
                      <span className="text-neutral-300">Comisiones Barberos (50%)</span>
                      <span className="font-bold text-white">Bs. 820,00</span>
                    </div>
                  </div>
                )}

                {activeIndex === 2 && (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-[#131620] border border-[#d4af37]/35 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#d4af37]/20 border border-[#d4af37] flex items-center justify-center text-[#f3be65] font-bold text-sm">
                          JM
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Javier Mendoza</p>
                          <p className="text-[11px] text-[#f3be65]">Nivel Oro • 14 Visitas</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#d4af37]/15 text-[#f3be65] text-xs font-bold">
                        280 pts
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#131620] border border-white/[0.05] space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-neutral-400">Progreso hacia Nivel VIP</span>
                        <span className="text-[#f3be65] font-semibold">85%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden">
                        <div className="h-full w-[85%] rounded-full bg-gradient-to-r from-[#d4af37] to-[#f3be65]" />
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#131620] border border-white/[0.05] text-[11px] text-neutral-300">
                      <strong className="text-white">Preferencia:</strong> Degradado medio con navaja + ritual de toalla caliente.
                    </div>
                  </div>
                )}

                {activeIndex === 3 && (
                  <div className="space-y-2.5">
                    {[
                      { chair: "Sillón 01", barber: "Master Barber", status: "En atención", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
                      { chair: "Sillón 02", barber: "Senior Stylist", status: "Disponible", color: "text-[#f3be65] bg-[#f3be65]/10 border-[#f3be65]/30" },
                      { chair: "Sillón 03", barber: "Especialista Barba", status: "En atención", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
                    ].map((c, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#131620] border border-white/[0.05] flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">{c.chair}</p>
                          <p className="text-[11px] text-neutral-400">{c.barber}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${c.color}`}>
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeIndex === 4 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-neutral-400 uppercase">Demanda por Horario</span>
                        <p className="text-xs font-bold text-white flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#f3be65]" />
                          Hora Pico: 17:00 - 19:30
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-0.5">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +24%
                      </span>
                    </div>
                    <div className="h-28 pt-4 px-2 rounded-xl bg-[#131620] border border-white/[0.05] flex items-end justify-between gap-2">
                      {[35, 55, 48, 70, 62, 95, 100, 82].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <div
                            style={{ height: `${h}%` }}
                            className={`w-full rounded-t-md transition-all duration-500 ${
                              h >= 90
                                ? "bg-gradient-to-t from-[#d4af37] to-[#f3be65] shadow-[0_0_10px_rgba(243,190,101,0.4)]"
                                : "bg-white/15"
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-neutral-400 px-1">
                      <span>10:00</span>
                      <span>13:00</span>
                      <span>16:00</span>
                      <span className="text-[#f3be65] font-bold">18:00</span>
                      <span>20:00</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Carousel Controls Bar */}
          <div className="px-6 sm:px-10 py-4 bg-[#0d0f16] border-t border-white/[0.06] flex items-center justify-between">
            {/* Step Dots */}
            <div className="flex items-center gap-2">
              {FEATURE_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => changeSlide(idx)}
                  aria-label={`Ir a ${s.tabLabel}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? "w-7 bg-[#f3be65]"
                      : "w-2 bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>

            {/* Prev / Next Tactile Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                aria-label="Anterior funcionalidad"
                className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 flex items-center justify-center text-neutral-300 hover:text-[#f3be65] active:scale-[0.95] transition-[transform,background-color,color] duration-150 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Siguiente funcionalidad"
                className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 flex items-center justify-center text-neutral-300 hover:text-[#f3be65] active:scale-[0.95] transition-[transform,background-color,color] duration-150 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
