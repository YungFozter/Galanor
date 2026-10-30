"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Service, Barber, Appointment } from "@/types/models";
import { TIME_SLOTS } from "@/data/mockData";
import { formatPrice } from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TenantBookingPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [tenantName, setTenantName] = useState("Galanor Studio");

  // Stepper state
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState("Hoy");
  const [selectedTime, setSelectedTime] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    async function loadTenantData() {
      try {
        const [servRes, barbRes, setRes] = await Promise.all([
          fetch(`/api/services?tenantId=${slug}`).then((r) => r.json()),
          fetch(`/api/barbers?tenantId=${slug}`).then((r) => r.json()),
          fetch("/api/settings").then((r) => r.json()),
        ]);

        if (Array.isArray(servRes)) setServices(servRes);
        if (Array.isArray(barbRes)) setBarbers(barbRes);
        if (setRes?.tenant?.name) setTenantName(setRes.tenant.name);
      } catch (err) {
        console.error("Failed to load tenant booking:", err);
      }
    }
    loadTenantData();
  }, [slug]);

  const handleFinishBooking = async () => {
    if (!selectedService || !selectedBarber || !selectedTime || !clientName || !clientPhone) {
      return;
    }

    const payload = {
      tenantId: slug,
      clientName,
      clientPhone,
      serviceId: selectedService.id,
      barberId: selectedBarber.id,
      date: selectedDate,
      time: selectedTime,
      price: selectedService.price,
      status: "confirmed",
      notes,
    };

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.appointment) {
        setConfirmedApt({
          ...data.appointment,
          serviceName: selectedService.name,
          barberName: selectedBarber.name,
        });
        setStep(5);
      }
    } catch (err) {
      console.error("Error creating booking:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#e5e1e4] flex flex-col relative overflow-hidden">
      {/* Background radial glow */}
      <div className="pointer-events-none fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[radial-gradient(circle_at_center,rgba(212,162,76,0.12)_0%,transparent_70%)] blur-3xl -z-10" />

      {/* Main Platform Header */}
      <Navbar variant="booking" tenantName={tenantName} />

      <main className="flex-1 py-8 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Back Action Bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 text-xs font-semibold text-[#d3c4b2] hover:text-[#f3be65] hover:border-[#f3be65]/40 transition-all shadow-sm group"
            >
              <span className="material-symbols-outlined text-[17px] group-hover:-translate-x-0.5 transition-transform">
                arrow_back
              </span>
              <span>Volver a la Plataforma</span>
            </Link>

            <span className="text-xs text-[#9c8f7e] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span>
              <span>Portal de Reserva</span>
            </span>
          </div>

          {/* Header Branding */}
          <header className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1b1b1d] border border-[#4f4537]/40 text-[#f3be65] text-xs font-semibold">
              <span className="material-symbols-outlined text-[17px]">content_cut</span>
              <span>{tenantName}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#f5f5f5] tracking-tight">
              Reserva tu Experiencia
            </h1>
            <p className="text-xs sm:text-sm text-[#9c8f7e] max-w-md mx-auto">
              Atención personalizada de excelencia. Selecciona tus preferencias paso a paso.
            </p>
          </header>

        {/* Card Container */}
        <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Stepper Header */}
          {step < 5 && (
            <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-4">
              {[
                { n: 1, label: "Servicio" },
                { n: 2, label: "Barbero" },
                { n: 3, label: "Horario" },
                { n: 4, label: "Tus Datos" },
              ].map((s) => (
                <div key={s.n} className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step === s.n
                        ? "bg-[#d4a24c] text-[#432c00] shadow-md shadow-[#d4a24c]/30"
                        : step > s.n
                        ? "bg-[#201f21] text-[#f3be65]"
                        : "bg-[#131315] text-[#9c8f7e]"
                    }`}
                  >
                    {s.n}
                  </div>
                  <span
                    className={`text-xs hidden sm:inline font-medium ${
                      step === s.n ? "text-[#f5f5f5]" : "text-[#9c8f7e]"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* STEP 1: Servicio */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold">
                Paso 1: Selecciona el servicio
              </h2>
              <div className="space-y-3">
                {services.map((serv) => (
                  <div
                    key={serv.id}
                    onClick={() => {
                      setSelectedService(serv);
                      setStep(2);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedService?.id === serv.id
                        ? "bg-[#201f21] border-[#d4a24c]"
                        : "bg-[#131315] border-[#4f4537]/30 hover:border-[#4f4537] hover:bg-[#18181c]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#f5f5f5] text-sm">
                          {serv.name}
                        </span>
                        {serv.popular && (
                          <span className="text-[10px] bg-[#d4a24c]/20 text-[#f3be65] px-2 py-0.5 rounded font-medium">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#9c8f7e] mt-1 max-w-md line-clamp-2">
                        {serv.description}
                      </p>
                      <span className="text-xs text-[#9c8f7e] block mt-1.5">
                        ⏱ {serv.durationMinutes} minutos
                      </span>
                    </div>

                    <div className="text-right pl-4">
                      <span className="font-display font-bold text-base text-[#f3be65] block">
                        {formatPrice(serv.price)}
                      </span>
                      <span className="text-[11px] text-[#9c8f7e] hover:text-[#f3be65]">
                        Elegir →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Barbero */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold">
                  Paso 2: Elige tu barbero de confianza
                </h2>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-[#9c8f7e] hover:text-[#e5e1e4]"
                >
                  ← Cambiar servicio
                </button>
              </div>

              <div className="space-y-3">
                {barbers.map((barb) => (
                  <div
                    key={barb.id}
                    onClick={() => {
                      setSelectedBarber(barb);
                      setStep(3);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-4 ${
                      selectedBarber?.id === barb.id
                        ? "bg-[#201f21] border-[#d4a24c]"
                        : "bg-[#131315] border-[#4f4537]/30 hover:border-[#4f4537] hover:bg-[#18181c]"
                    }`}
                  >
                    <img
                      src={barb.avatar}
                      alt={barb.name}
                      className="w-14 h-14 rounded-xl object-cover border border-[#4f4537]/30"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#f5f5f5]">
                          {barb.name}
                        </span>
                        <span className="text-xs text-[#f3be65] font-bold">★ {barb.rating}</span>
                      </div>
                      <span className="text-xs text-[#d4a24c] block mt-0.5">{barb.role}</span>
                      <p className="text-xs text-[#9c8f7e] mt-1 line-clamp-1">
                        {barb.specialties?.join(" • ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Fecha y Hora */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold">
                  Paso 3: Bloque de Fecha y Horario
                </h2>
                <button
                  onClick={() => setStep(2)}
                  className="text-xs text-[#9c8f7e] hover:text-[#e5e1e4]"
                >
                  ← Cambiar barbero
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-[#9c8f7e] block">Día de la cita</label>
                <div className="grid grid-cols-3 gap-2">
                  {["Hoy", "Mañana", "En 2 días"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDate(d)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        selectedDate === d
                          ? "bg-[#d4a24c] text-[#432c00] border-[#d4a24c]"
                          : "bg-[#131315] text-[#d3c4b2] border-[#4f4537]/30"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-[#9c8f7e] block">Horarios disponibles</label>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`py-2 px-1 text-center rounded-lg text-xs font-medium border transition-all ${
                        selectedTime === slot
                          ? "bg-[#d4a24c] text-[#432c00] font-bold border-[#d4a24c] shadow-md shadow-[#d4a24c]/20"
                          : "bg-[#131315] text-[#d3c4b2] border-[#4f4537]/30 hover:border-[#f3be65]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  disabled={!selectedTime}
                  onClick={() => setStep(4)}
                  className="px-6 py-2.5 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs font-bold disabled:opacity-40"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Datos del Cliente */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold">
                  Paso 4: Datos de confirmación
                </h2>
                <button
                  onClick={() => setStep(3)}
                  className="text-xs text-[#9c8f7e] hover:text-[#e5e1e4]"
                >
                  ← Cambiar horario
                </button>
              </div>

              {/* Resumen */}
              <div className="p-4 rounded-xl bg-[#131315] border border-[#4f4537]/20 text-xs space-y-2 text-[#d3c4b2]">
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Servicio:</span>
                  <span className="font-semibold text-[#f5f5f5]">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Barbero:</span>
                  <span className="font-semibold text-[#f5f5f5]">{selectedBarber?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Fecha y Hora:</span>
                  <span className="font-bold text-[#f3be65]">
                    {selectedDate} a las {selectedTime} hrs
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#4f4537]/20 text-sm">
                  <span className="text-[#9c8f7e]">Total a pagar:</span>
                  <span className="font-bold text-[#f5f5f5]">
                    {selectedService && formatPrice(selectedService.price)}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-xs text-[#c7c7cc] block mb-1">Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Marcelo Díaz"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#131315] border border-[#4f4537]/30 rounded-xl text-sm text-[#f5f5f5] focus:outline-none focus:border-[#d4a24c]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#c7c7cc] block mb-1">
                    Teléfono / WhatsApp * (para confirmación)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+56 9 1234 5678"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#131315] border border-[#4f4537]/30 rounded-xl text-sm text-[#f5f5f5] focus:outline-none focus:border-[#d4a24c]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#c7c7cc] block mb-1">Notas especiales (opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej: Fade bajo, primera visita..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#131315] border border-[#4f4537]/30 rounded-xl text-sm text-[#f5f5f5] focus:outline-none focus:border-[#d4a24c]"
                  />
                </div>
              </div>

              <button
                disabled={!clientName || !clientPhone}
                onClick={handleFinishBooking}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#b87333] text-[#0e0e10] font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4a24c]/20 disabled:opacity-40 mt-4 cursor-pointer"
              >
                Confirmar Cita Ahora
              </button>
            </div>
          )}

          {/* STEP 5: Confirmación */}
          {step === 5 && confirmedApt && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#f3be65]/15 border border-[#f3be65]/40 text-[#f3be65] flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[36px]">check_circle</span>
              </div>

              <h3 className="font-display text-2xl font-bold text-[#f5f5f5]">
                ¡Tu Reserva Está Confirmada!
              </h3>
              <p className="text-xs text-[#9c8f7e] max-w-sm mx-auto">
                Te esperamos en {tenantName}. Hemos guardado tu cita en nuestro sistema.
              </p>

              <div className="p-4 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-left text-xs space-y-2 max-w-sm mx-auto text-[#d3c4b2]">
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Código de Turno:</span>
                  <span className="font-mono text-[#f3be65] font-bold">{confirmedApt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Cliente:</span>
                  <span className="text-[#f5f5f5] font-medium">{confirmedApt.clientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Servicio:</span>
                  <span className="text-[#f5f5f5] font-medium">{confirmedApt.serviceName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Barbero:</span>
                  <span className="text-[#f5f5f5] font-medium">{confirmedApt.barberName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9c8f7e]">Fecha y Hora:</span>
                  <span className="text-[#f3be65] font-bold">
                    {confirmedApt.date} a las {confirmedApt.time} hrs
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-block px-6 py-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs font-semibold text-[#f5f5f5] transition-colors"
                >
                  Volver al Inicio
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>

    {/* Footer */}
    <Footer />
  </div>
);
}

