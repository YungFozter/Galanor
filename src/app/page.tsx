"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/ServicesSection";
import { BarbersSection } from "@/components/BarbersSection";
import { BarbershopSelectorModal } from "@/components/BarbershopSelectorModal";
import { CheckAppointmentModal } from "@/components/CheckAppointmentModal";
import { AdminDashboard } from "@/components/AdminDashboard";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import { MOCK_SERVICES, MOCK_BARBERS, INITIAL_APPOINTMENTS } from "@/data/mockData";
import { Service, Barber, Appointment } from "@/types/barbershop";
import { Tenant } from "@/types/models";
import {
  Coffee,
  Clock,
  Music,
  Wifi,
  Store,
  MapPin,
  Star,
  ChevronRight,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const FALLBACK_TENANTS: Tenant[] = [
  {
    id: "tenant-galanor",
    slug: "galanor-barber-studio",
    name: "Galanor Barber Studio",
    ownerEmail: "admin@galanor.cl",
    chairsCount: 6,
    city: "Santa Cruz de la Sierra",
    address: "Equipetrol Norte, Calle 4 Este",
    phone: "+591 72125280",
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"client" | "admin">("client");
  const [services, setServices] = useState<Service[]>(MOCK_SERVICES);
  const [barbers, setBarbers] = useState<Barber[]>(MOCK_BARBERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [tenants, setTenants] = useState<Tenant[]>(FALLBACK_TENANTS);

  // Modals state
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isCheckOpen, setIsCheckOpen] = useState(false);

  // Load live data from Neon via API endpoints
  useEffect(() => {
    async function loadData() {
      try {
        const [servRes, barbRes, aptRes, tenRes] = await Promise.allSettled([
          fetch("/api/services").then((r) => r.json()),
          fetch("/api/barbers").then((r) => r.json()),
          fetch("/api/appointments").then((r) => r.json()),
          fetch("/api/tenants").then((r) => r.json()),
        ]);

        if (servRes.status === "fulfilled" && Array.isArray(servRes.value) && servRes.value.length > 0) {
          setServices(servRes.value);
        }
        if (barbRes.status === "fulfilled" && Array.isArray(barbRes.value) && barbRes.value.length > 0) {
          setBarbers(barbRes.value);
        }
        if (aptRes.status === "fulfilled" && Array.isArray(aptRes.value) && aptRes.value.length > 0) {
          setAppointments(aptRes.value);
        }
        if (tenRes.status === "fulfilled" && Array.isArray(tenRes.value) && tenRes.value.length > 0) {
          setTenants(tenRes.value);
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

  const handleSelectService = () => {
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

            {/* Explorar Barberías Section (#barberias) */}
            <section
              id="barberias"
              className="py-20 bg-[#0b0d14] border-t border-white/[0.06] relative"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2">
                      <Store className="w-3.5 h-3.5" />
                      <span>Directorio Oficial</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
                      Barberías Afiliadas a Galanor
                    </h2>
                    <p className="text-neutral-400 text-sm sm:text-base mt-2 max-w-xl">
                      Selecciona tu barbería de preferencia para acceder a su portal exclusivo y agendar tu cita al instante.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setIsCheckOpen(true)}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-neutral-200 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[17px] text-[#f4d171]">
                        event_available
                      </span>
                      <span>Consultar Mi Cita</span>
                    </button>

                    <button
                      onClick={handleOpenBooking}
                      className="px-4 py-2.5 rounded-xl bg-[#d4af37]/15 hover:bg-[#d4af37]/25 border border-[#d4af37]/40 text-xs font-semibold text-[#f4d171] transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Buscador Rápido</span>
                    </button>
                  </div>
                </div>

                {/* Registered Barbershops Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tenants.map((shop) => (
                    <div
                      key={shop.id}
                      className="group rounded-2xl bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/45 p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#d4af37]/20 to-[#d4af37]/5 border border-[#d4af37]/30 flex items-center justify-center text-[#f4d171]">
                            <Store className="w-6 h-6" />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">
                              <ShieldCheck className="w-3 h-3" />
                              Verificada
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f4d171] text-xs font-semibold">
                              <Star className="w-3 h-3 fill-[#f4d171]" />
                              4.9
                            </span>
                          </div>
                        </div>

                        <h3 className="text-xl font-serif font-bold text-white group-hover:text-[#f4d171] transition-colors">
                          {shop.name}
                        </h3>

                        <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-2">
                          <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                          <span>
                            {shop.address || "Atención con reserva previa"} •{" "}
                            {shop.city || "Bolivia"}
                          </span>
                        </div>

                        <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
                          Cortes clásicos, degradados de precisión, ritual de barba con toallas calientes y atención sin esperas.
                        </p>
                      </div>

                      <div className="pt-5 mt-6 border-t border-white/[0.06] flex items-center justify-between">
                        <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          Turnos Disponibles
                        </span>

                        <Link
                          href={`/${shop.slug}/reservar`}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b48332] text-[#090a0f] font-bold text-xs flex items-center gap-1.5 hover:brightness-110 transition-all shadow-md shadow-[#d4af37]/15"
                        >
                          <span>Reservar Turno</span>
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}

                  {/* Card for New Barbershop Owners */}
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
                      <h3 className="text-lg font-serif font-bold text-white mt-1">
                        ¿Eres dueño de una barbería?
                      </h3>
                      <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                        Digitaliza tu salón con agenda online 24/7, control de caja y comisiones en Bolivianos (Bs.), y fidelización de clientes.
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
                        Ingresar
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Catálogo & Tendencias Section (#servicios) */}
            <ServicesSection
              services={services}
              onSelectService={handleSelectService}
            />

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
