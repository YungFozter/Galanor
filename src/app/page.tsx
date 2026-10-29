"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/ServicesSection";
import { BarbersSection } from "@/components/BarbersSection";
import { BookingModal } from "@/components/BookingModal";
import { AdminDashboard } from "@/components/AdminDashboard";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import { MOCK_SERVICES, MOCK_BARBERS, INITIAL_APPOINTMENTS } from "@/data/mockData";
import { Service, Barber, Appointment } from "@/types/barbershop";
import { Coffee, Clock, Music, Wifi } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"client" | "admin">("client");
  const [services, setServices] = useState<Service[]>(MOCK_SERVICES);
  const [barbers, setBarbers] = useState<Barber[]>(MOCK_BARBERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);

  // Load live data from Neon via API endpoints
  useEffect(() => {
    async function loadData() {
      try {
        const [servRes, barbRes, aptRes] = await Promise.allSettled([
          fetch("/api/services").then((r) => r.json()),
          fetch("/api/barbers").then((r) => r.json()),
          fetch("/api/appointments").then((r) => r.json()),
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
      } catch (err) {
        console.warn("Using fallback local data:", err);
      }
    }

    loadData();
  }, []);

  // Booking modal state
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);

  const handleOpenBooking = () => {
    setSelectedService(null);
    setSelectedBarber(null);
    setIsBookingOpen(true);
  };

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    setSelectedBarber(null);
    setIsBookingOpen(true);
  };

  const handleSelectBarber = (barber: Barber) => {
    setSelectedBarber(barber);
    setSelectedService(null);
    setIsBookingOpen(true);
  };

  const handleBookingConfirmed = async (newApt: Appointment) => {
    setAppointments((prev) => [newApt, ...prev]);

    // Persist to Neon Database
    try {
      await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newApt),
      });
    } catch (err) {
      console.error("Failed to persist appointment to Neon:", err);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: Appointment["status"]) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt))
    );

    // Update in Neon Database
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

      {/* Main Content: Switches between Client View and Admin Management */}
      <main className="flex-1">
        {activeTab === "client" ? (
          <>
            {/* Hero Section */}
            <Hero onOpenBooking={handleOpenBooking} />

            {/* Services Section */}
            <ServicesSection
              services={services}
              onSelectService={handleSelectService}
            />

            {/* The Galanor Experience Banner */}
            <section className="py-16 bg-[#0a0c13] border-y border-white/[0.06]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-xl mx-auto mb-10">
                  <span className="text-xs uppercase tracking-widest text-[#d4af37] font-semibold">
                    Amenidades de Cortesía
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-white mt-1">
                    Más que un corte, tu momento del día
                  </h3>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Coffee className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">Café de Especialidad</h4>
                    <p className="text-xs text-neutral-400">Espresso y destilados de cortesía.</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">Reserva Exacta</h4>
                    <p className="text-xs text-neutral-400">Sin filas ni tiempos de espera.</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Music className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">Ambiente Sonoro</h4>
                    <p className="text-xs text-neutral-400">Acústica cuidada y jazz lounge.</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.05] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#d4af37]/10 text-[#f4d171] flex items-center justify-center mx-auto">
                      <Wifi className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-white text-sm">WiFi de Alta Velocidad</h4>
                    <p className="text-xs text-neutral-400">Espacios cómodos para trabajar.</p>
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

      {/* Mobile Bottom Navigation (Native App feel) */}
      <MobileBottomNav
        onOpenBooking={handleOpenBooking}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Booking Modal / Flow */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        services={services}
        barbers={barbers}
        initialService={selectedService}
        initialBarber={selectedBarber}
        onBookingConfirmed={handleBookingConfirmed}
      />
    </div>
  );
}
