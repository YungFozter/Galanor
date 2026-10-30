"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { BarbersSection } from "@/components/BarbersSection";
import { BarbershopSelectorModal } from "@/components/BarbershopSelectorModal";
import { CheckAppointmentModal } from "@/components/CheckAppointmentModal";
import { AdminDashboard } from "@/components/AdminDashboard";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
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

export default function Home() {
  const [activeTab, setActiveTab] = useState<"client" | "admin">("client");
  const [barbers, setBarbers] = useState<Barber[]>(MOCK_BARBERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);

  // Modals state
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isCheckOpen, setIsCheckOpen] = useState(false);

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
            {/* Hero Section */}
            <Hero onOpenBooking={handleOpenBooking} />

            {/* Barberías Afiliadas a Galanor Section (#barberias) */}
            <section
              id="barberias"
              className="py-20 bg-[#0b0d14] border-t border-white/[0.06] relative"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                      className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-neutral-200 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <span>Consultar Mi Cita</span>
                    </button>

                    <button
                      onClick={handleOpenBooking}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b48332] text-[#090a0f] text-xs font-bold transition-all flex items-center gap-2 hover:brightness-110 shadow-lg shadow-[#d4af37]/15 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ver Barberías Disponibles</span>
                    </button>
                  </div>
                </div>

                {/* Network Highlights Grid (No hardcoded shop names) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Red en Crecimiento */}
                  <div className="rounded-2xl bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/40 p-6 flex flex-col justify-between transition-all duration-300">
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
                  </div>

                  {/* Card 2: Experiencia para el Cliente */}
                  <div className="rounded-2xl bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/40 p-6 flex flex-col justify-between transition-all duration-300">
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
                        className="text-xs font-bold text-[#f4d171] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Elegir Barbería</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Card 3: Para Dueños de Barbería */}
                  <div className="rounded-2xl bg-gradient-to-br from-[#141824] to-[#0e1017] border border-dashed border-[#d4af37]/35 p-6 flex flex-col justify-between">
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
                        className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-[#d4af37] text-white hover:text-[#090a0f] font-semibold text-xs text-center transition-all"
                      >
                        Afiliar mi Barbería
                      </Link>
                      <Link
                        href="/login"
                        className="py-2.5 px-3 rounded-xl border border-white/10 hover:border-[#d4af37]/40 text-xs font-medium text-neutral-300 hover:text-[#f4d171] transition-all"
                      >
                        Iniciar Sesión
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Experiencia Galanor Section (#experiencia) */}
            <section
              id="experiencia"
              className="py-20 bg-[#0a0c13] border-y border-white/[0.06]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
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
                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Coffee className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">
                      Café de Especialidad
                    </h4>
                    <p className="text-xs text-neutral-400">
                      Bebidas y atención de cortesía en cada visita.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">
                      Reserva Exacta
                    </h4>
                    <p className="text-xs text-neutral-400">
                      Sin filas ni tiempos de espera innecesarios.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Music className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">
                      Ambiente Selecto
                    </h4>
                    <p className="text-xs text-neutral-400">
                      Acústica cuidada y confort de primer nivel.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Wifi className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">
                      Pago Transparente (Bs.)
                    </h4>
                    <p className="text-xs text-neutral-400">
                      Abona en el local por QR Simple o Efectivo.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Barbers Section */}
            <BarbersSection
              barbers={barbers}
              onSelectBarber={handleSelectBarber}
            />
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
