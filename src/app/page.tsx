"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { BarbersSection } from "@/components/BarbersSection";
import { BarbershopSelectorModal } from "@/components/BarbershopSelectorModal";
import { CheckAppointmentModal } from "@/components/CheckAppointmentModal";
import { AdminDashboard } from "@/components/AdminDashboard";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import {
  PerspectiveScrollSection,
  ScrollBeamConnector,
  FloatingScrollTimeline,
} from "@/components/ScrollChoreography";
import { MOCK_BARBERS, INITIAL_APPOINTMENTS } from "@/data/mockData";
import { Barber, Appointment } from "@/types/barbershop";
import {
  Coffee,
  Clock,
  Music,
  Wifi,
  Store,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

interface SpotlightTiltCardProps {
  children: React.ReactNode;
  index: number;
  isVisible: boolean;
  dashed?: boolean;
}

function SpotlightTiltCard({
  children,
  index,
  isVisible,
  dashed = false,
}: SpotlightTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    const spot = spotlightRef.current;
    if (!el || !spot) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -3;
    const rotateY = ((x - centerX) / centerX) * 3;

    el.style.transition = "transform 100ms ease-out, border-color 300ms ease";
    el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -4px, 0) scale(1)`;

    spot.style.opacity = "1";
    spot.style.background = `radial-gradient(360px circle at ${x.toFixed(
      0
    )}px ${y.toFixed(0)}px, rgba(243, 190, 101, 0.14), transparent 70%)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    const spot = spotlightRef.current;
    if (el) {
      el.style.transition =
        "transform 450ms cubic-bezier(0.23, 1, 0.32, 1), border-color 300ms ease";
      el.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0px, 0) scale(1)";
    }
    if (spot) {
      spot.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transitionDelay: isVisible ? `${index * 90}ms` : "0ms",
        transform: isVisible
          ? "perspective(1000px) translate3d(0, 0px, 0) scale(1)"
          : "perspective(1000px) translate3d(0, 24px, 0) scale(0.96)",
        opacity: isVisible ? 1 : 0,
        transition:
          "transform 520ms cubic-bezier(0.23, 1, 0.32, 1), opacity 520ms cubic-bezier(0.23, 1, 0.32, 1), border-color 300ms ease",
      }}
      className={`relative overflow-hidden rounded-2xl p-6 flex flex-col justify-between will-change-transform ${
        dashed
          ? "bg-gradient-to-br from-[#141824] to-[#0e1017] border border-dashed border-[#d4af37]/35 hover:border-[#d4af37]/70"
          : "bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/50"
      } shadow-lg hover:shadow-2xl hover:shadow-black/60`}
    >
      {/* 3A: Dynamic Cursor Spotlight Radial Glow (Zero React Re-renders) */}
      <div
        ref={spotlightRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
      />

      <div className="relative z-10 flex-1 flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"client" | "admin">("client");
  const [barbers, setBarbers] = useState<Barber[]>(MOCK_BARBERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);

  // Modals state
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isCheckOpen, setIsCheckOpen] = useState(false);

  // Scroll visibility for #barberias (3B)
  const barberiasSectionRef = useRef<HTMLElement>(null);
  const [barberiasVisible, setBarberiasVisible] = useState(false);

  useEffect(() => {
    const node = barberiasSectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setBarberiasVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Load live data from Neon via API endpoints
  useEffect(() => {
    async function loadData() {
      try {
        const [barbRes, aptRes] = await Promise.allSettled([
          fetch("/api/barbers").then((r) => r.json()),
          fetch("/api/appointments").then((r) => r.json()),
        ]);

        if (barbRes.status === "fulfilled" && Array.isArray(barbRes.value) && barbRes.value.length > 0) {
          setBarbers(barbRes.value);
        }
        if (aptRes.status === "fulfilled" && Array.isArray(aptRes.value) && aptRes.value.length > 0) {
          setAppointments(aptRes.value);
        }
      } catch (err) {
        console.warn("Using fallback local data:", err);
      }
    }

    loadData();
  }, []);

  const handleOpenBooking = () => {
    setIsSelectorOpen(true);
  };

  const handleSelectBarber = () => {
    setIsSelectorOpen(true);
  };

  const handleUpdateStatus = async (id: string, newStatus: Appointment["status"]) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt))
    );

    try {
      await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
    } catch (err) {
      console.error("Failed to update status in Neon:", err);
    }
  };

  const experienceItems = [
    {
      icon: Coffee,
      title: "Café de Especialidad",
      desc: "Bebidas y atención de cortesía en cada visita.",
      delay: "0s",
      haloDelay: "0s",
    },
    {
      icon: Clock,
      title: "Reserva Exacta",
      desc: "Sin filas ni tiempos de espera innecesarios.",
      delay: "0.65s",
      haloDelay: "0.8s",
    },
    {
      icon: Music,
      title: "Ambiente Selecto",
      desc: "Acústica cuidada y confort de primer nivel.",
      delay: "1.3s",
      haloDelay: "1.6s",
    },
    {
      icon: Wifi,
      title: "Pago Transparente (Bs.)",
      desc: "Abona en el local por QR Simple o Efectivo.",
      delay: "1.95s",
      haloDelay: "2.4s",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#090a0f] text-neutral-100 selection:bg-[#d4af37]/30 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        onOpenBooking={handleOpenBooking}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === "client" ? (
          <>
            {/* S5: Floating Section Timeline Navigator */}
            <FloatingScrollTimeline />

            {/* Hero Section (2A + S1 Apple Depth Parallax) */}
            <Hero onOpenBooking={handleOpenBooking} />

            {/* Barberías Afiliadas a Galanor Section (#barberias) - 3A + 3B + S4 */}
            <section
              ref={barberiasSectionRef}
              id="barberias"
              className="py-20 bg-[#0b0d14] border-t border-white/[0.06] relative"
            >
              <PerspectiveScrollSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2">
                      <Store className="w-3.5 h-3.5" />
                      <span>Comunidad & Red Oficial</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
                      Barberías Afiliadas a Galanor
                    </h2>
                    <p className="text-neutral-400 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                      Cada vez más barberías y estudios de autor confían en Galanor para modernizar su atención, gestionar sus turnos en tiempo real y brindar a sus clientes una experiencia sin esperas.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      onClick={() => setIsCheckOpen(true)}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-neutral-200 active:scale-[0.97] transition-all duration-150 flex items-center gap-2 cursor-pointer"
                    >
                      <span>Consultar Mi Cita</span>
                    </button>

                    <button
                      onClick={handleOpenBooking}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b48332] text-[#090a0f] text-xs font-bold active:scale-[0.97] transition-all duration-150 flex items-center gap-2 hover:brightness-110 shadow-lg shadow-[#d4af37]/15 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ver Barberías Disponibles</span>
                    </button>
                  </div>
                </div>

                {/* Network Highlights Grid with 3A (Cursor Spotlight) + 3B (Scroll Stagger & 3D Tilt) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Red en Crecimiento */}
                  <SpotlightTiltCard index={0} isVisible={barberiasVisible}>
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#d4af37]/20 to-[#d4af37]/5 border border-[#d4af37]/30 flex items-center justify-center text-[#f4d171]">
                          <TrendingUp className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">
                          <ShieldCheck className="w-3 h-3" />
                          Red Verificada
                        </span>
                      </div>

                      <h3 className="text-xl font-serif font-bold text-white">
                        Salones que Operan con Galanor
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-400 mt-3 leading-relaxed">
                        Múltiples barberías independientes y estudios especializados ya utilizan nuestra plataforma día a día para coordinar sus sillones, optimizar la agenda de sus barberos y atender con puntualidad exacta.
                      </p>
                    </div>

                    <div className="pt-5 mt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#d4af37] font-medium">
                      <span>Estándar de calidad garantizado</span>
                      <span className="text-white font-bold">100% Digital</span>
                    </div>
                  </SpotlightTiltCard>

                  {/* Card 2: Experiencia para el Cliente */}
                  <SpotlightTiltCard index={1} isVisible={barberiasVisible}>
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#d4af37]/20 to-[#d4af37]/5 border border-[#d4af37]/30 flex items-center justify-center text-[#f4d171]">
                          <Store className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f4d171] text-[10px] font-semibold">
                          Reserva 24/7
                        </span>
                      </div>

                      <h3 className="text-xl font-serif font-bold text-white">
                        Tu Barbería a un Clic de Distancia
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-400 mt-3 leading-relaxed">
                        Con nuestro directorio integrado puedes encontrar las barberías registradas, comparar sus servicios con precios claros en Bolivianos (Bs.), elegir a tu profesional favorito y asegurar tu turno en segundos.
                      </p>
                    </div>

                    <div className="pt-5 mt-6 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Directorio Activo
                      </span>

                      <button
                        onClick={handleOpenBooking}
                        className="text-xs font-bold text-[#f4d171] hover:underline flex items-center gap-1 cursor-pointer group/btn"
                      >
                        <span>Elegir Barbería</span>
                        <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </SpotlightTiltCard>

                  {/* Card 3: Para Dueños de Barbería */}
                  <SpotlightTiltCard index={2} isVisible={barberiasVisible} dashed>
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/25 flex items-center justify-center text-[#f4d171] mb-4">
                        <span className="material-symbols-outlined text-[24px]">
                          add_business
                        </span>
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-[#d4af37] font-bold">
                        Galanor BarberOS
                      </span>
                      <h3 className="text-xl font-serif font-bold text-white mt-1">
                        ¿Tienes una barbería? Súmate hoy
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-400 mt-2 leading-relaxed">
                        Únete a los salones que ya automatizaron su negocio con control de caja y comisiones en Bs., programa de fidelidad y portal propio de reservas.
                      </p>
                    </div>

                    <div className="pt-5 mt-6 border-t border-white/[0.06] flex items-center gap-2">
                      <Link
                        href="/register"
                        className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-[#d4af37] text-white hover:text-[#090a0f] font-semibold text-xs text-center active:scale-[0.97] transition-all duration-150"
                      >
                        Afiliar mi Barbería
                      </Link>
                      <Link
                        href="/login"
                        className="py-2.5 px-3 rounded-xl border border-white/10 hover:border-[#d4af37]/40 text-xs font-medium text-neutral-300 hover:text-[#f4d171] active:scale-[0.97] transition-all duration-150"
                      >
                        Iniciar Sesión
                      </Link>
                    </div>
                  </SpotlightTiltCard>
                </div>
              </PerspectiveScrollSection>
            </section>

            {/* S2: Laser Scroll Beam Connector */}
            <ScrollBeamConnector />

            {/* Experiencia Galanor Section (#experiencia) - 4A Perpetual Floating & Rotating Icons + S4 */}
            <section
              id="experiencia"
              className="py-20 bg-[#0a0c13] border-y border-white/[0.06]"
            >
              <PerspectiveScrollSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <div className="text-center max-w-2xl mx-auto">
                  <span className="text-xs uppercase tracking-widest text-[#d4af37] font-semibold">
                    Experiencia Galanor
                  </span>
                  <h3 className="text-3xl font-serif font-bold text-white mt-1">
                    Más que un corte, un estándar de excelencia
                  </h3>
                  <p className="text-neutral-400 text-sm mt-2">
                    Cada barbería integrada en nuestra plataforma cumple con protocolos de hospitalidad, higiene y puntualidad rigurosa.
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                  {experienceItems.map((item, idx) => {
                    const IconComponent = item.icon;
                    return (
                      <div
                        key={idx}
                        className="group relative overflow-hidden p-6 rounded-2xl bg-[#11141c] border border-white/[0.06] hover:border-[#d4af37]/40 text-center space-y-3 transition-all duration-300 hover:-translate-y-1"
                      >
                        {/* Top gold accent bar */}
                        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#f3be65] to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

                        {/* Perpetual Floating & Rotating Icon with Concentric Halo */}
                        <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
                          <div
                            style={{ animationDelay: item.haloDelay }}
                            className="animate-halo-ring absolute inset-0 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/30 pointer-events-none"
                          />
                          <div
                            style={{ animationDelay: item.delay }}
                            className="animate-float-rotate relative z-10 w-11 h-11 rounded-xl bg-[#161a26] border border-[#d4af37]/35 text-[#f4d171] flex items-center justify-center shadow-md shadow-[#d4af37]/15"
                          >
                            <IconComponent className="w-5 h-5" />
                          </div>
                        </div>

                        <h4 className="font-semibold text-white text-sm group-hover:text-[#f4d171] transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </PerspectiveScrollSection>
            </section>

            {/* S2: Laser Scroll Beam Connector */}
            <ScrollBeamConnector />

            {/* Barbers Section (5A + S4) */}
            <PerspectiveScrollSection>
              <BarbersSection
                barbers={barbers}
                onSelectBarber={handleSelectBarber}
              />
            </PerspectiveScrollSection>
          </>
        ) : (
          /* Admin / Barber Team Management Dashboard */
          <AdminDashboard
            appointments={appointments}
            barbers={barbers}
            onUpdateStatus={handleUpdateStatus}
            onOpenNewBooking={handleOpenBooking}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        onOpenBooking={handleOpenBooking}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Modals */}
      <BarbershopSelectorModal
        isOpen={isSelectorOpen}
        onClose={() => setIsSelectorOpen(false)}
      />
      <CheckAppointmentModal
        isOpen={isCheckOpen}
        onClose={() => setIsCheckOpen(false)}
      />
    </div>
  );
}
