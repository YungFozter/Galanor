"use client";

import React, { useState } from "react";
import { Service, Barber, Appointment } from "@/types/barbershop";
import { TIME_SLOTS } from "@/data/mockData";
import { formatPrice } from "@/lib/utils";
import {
  X,
  CheckCircle2,
  Calendar as CalendarIcon,
  Clock,
  User,
  Scissors,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: Service[];
  barbers: Barber[];
  initialService?: Service | null;
  initialBarber?: Barber | null;
  onBookingConfirmed: (newAppointment: Appointment) => void;
}

export function BookingModal({
  isOpen,
  onClose,
  services,
  barbers,
  initialService,
  initialBarber,
  onBookingConfirmed,
}: BookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(initialService || null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(initialBarber || null);
  const [selectedDate, setSelectedDate] = useState<string>("Hoy");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [createdApt, setCreatedApt] = useState<Appointment | null>(null);

  // Sync initial props
  React.useEffect(() => {
    if (initialService) {
      setSelectedService(initialService);
      setStep(2);
    }
    if (initialBarber) {
      setSelectedBarber(initialBarber);
      if (initialService) {
        setStep(3);
      }
    }
  }, [initialService, initialBarber]);

  if (!isOpen) return null;

  const handleFinishBooking = () => {
    if (!selectedService || !selectedBarber || !selectedTime || !clientName || !clientPhone) {
      return;
    }

    const appointment: Appointment = {
      id: `apt-${Date.now().toString().slice(-4)}`,
      clientName,
      clientPhone,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      barberId: selectedBarber.id,
      barberName: selectedBarber.name,
      date: selectedDate,
      time: selectedTime,
      price: selectedService.price,
      status: "confirmed",
    };

    setCreatedApt(appointment);
    onBookingConfirmed(appointment);
    setStep(5);
  };

  const handleReset = () => {
    setStep(1);
    setSelectedService(null);
    setSelectedBarber(null);
    setSelectedTime("");
    setClientName("");
    setClientPhone("");
    setCreatedApt(null);
    onClose();
  };

  const dateOptions = ["Hoy", "Mañana", "En 2 días", "En 3 días"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#11141c] border border-white/10 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between bg-[#151924]">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#d4af37]" />
            <h3 className="font-serif font-bold text-white text-lg">
              {step === 5 ? "¡Reserva Confirmada!" : "Reserva tu Experiencia Galanor"}
            </h3>
          </div>
          <button
            onClick={handleReset}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Indicator */}
        {step < 5 && (
          <div className="px-6 pt-4 pb-2 flex items-center justify-between border-b border-white/[0.04] bg-[#0f121a]">
            {[
              { num: 1, label: "Servicio" },
              { num: 2, label: "Barbero" },
              { num: 3, label: "Horario" },
              { num: 4, label: "Tus Datos" },
            ].map((s) => (
              <div key={s.num} className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step === s.num
                      ? "bg-[#d4af37] text-[#090a0f] shadow-md shadow-[#d4af37]/30"
                      : step > s.num
                      ? "bg-[#252b3b] text-[#f4d171]"
                      : "bg-[#181c26] text-neutral-500"
                  }`}
                >
                  {s.num}
                </div>
                <span
                  className={`text-xs hidden sm:inline font-medium ${
                    step === s.num ? "text-white" : "text-neutral-500"
                  }`}
                >
                  {s.label}
                </span>
                {s.num < 4 && <div className="hidden sm:block w-6 h-[1px] bg-white/10 mx-1" />}
              </div>
            ))}
          </div>
        )}

        {/* Step Contents */}
        <div className="p-6">
          {/* STEP 1: Servicio */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-wider text-[#d4af37] font-semibold">
                Paso 1: Selecciona el servicio deseado
              </p>
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {services.map((serv) => (
                  <div
                    key={serv.id}
                    onClick={() => {
                      setSelectedService(serv);
                      setStep(2);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedService?.id === serv.id
                        ? "bg-[#1c2233] border-[#d4af37]"
                        : "bg-[#141824] border-white/5 hover:border-white/20 hover:bg-[#181d2a]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">{serv.name}</span>
                        {serv.popular && (
                          <span className="text-[10px] bg-[#d4af37]/20 text-[#f4d171] px-1.5 py-0.5 rounded">
                            Popular
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1">
                        <span>{serv.durationMinutes} min</span>
                        <span>•</span>
                        <span className="text-[#f4d171] font-semibold">{formatPrice(serv.price)}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-500" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Barbero */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#d4af37] font-semibold">
                  Paso 2: Elige a tu barbero
                </p>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Volver a servicios
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 max-h-[350px] overflow-y-auto pr-1">
                {barbers.map((barb) => (
                  <div
                    key={barb.id}
                    onClick={() => {
                      setSelectedBarber(barb);
                      setStep(3);
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center gap-4 ${
                      selectedBarber?.id === barb.id
                        ? "bg-[#1c2233] border-[#d4af37]"
                        : "bg-[#141824] border-white/5 hover:border-white/20 hover:bg-[#181d2a]"
                    }`}
                  >
                    <img
                      src={barb.avatar}
                      alt={barb.name}
                      className="w-12 h-12 rounded-full object-cover border border-white/10"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white text-sm">{barb.name}</span>
                        <span className="text-xs text-[#f4d171] font-semibold">★ {barb.rating}</span>
                      </div>
                      <span className="text-xs text-[#d4af37] block mt-0.5">{barb.role}</span>
                      <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                        {barb.specialties.join(" • ")}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-500" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Fecha y Hora */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#d4af37] font-semibold">
                  Paso 3: Selecciona fecha y hora
                </p>
                <button
                  onClick={() => setStep(2)}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Cambiar barbero
                </button>
              </div>

              {/* Date selection pills */}
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400 font-medium">Día</label>
                <div className="grid grid-cols-4 gap-2">
                  {dateOptions.map((date) => (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                        selectedDate === date
                          ? "bg-[#d4af37] text-[#090a0f] border-[#d4af37]"
                          : "bg-[#141824] text-neutral-300 border-white/5 hover:border-white/20"
                      }`}
                    >
                      {date}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots grid */}
              <div className="space-y-1.5 pt-2">
                <label className="text-xs text-neutral-400 font-medium">Horarios disponibles</label>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[200px] overflow-y-auto pr-1">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`py-2 px-1 text-center rounded-lg text-xs font-medium border transition-all ${
                        selectedTime === slot
                          ? "bg-[#d4af37] text-[#090a0f] font-bold border-[#d4af37] shadow-md shadow-[#d4af37]/20"
                          : "bg-[#141824] text-neutral-300 border-white/5 hover:bg-[#1c2233] hover:text-white"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  disabled={!selectedTime}
                  onClick={() => setStep(4)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#f59e0b] text-[#090a0f] font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <span>Continuar</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Datos del Cliente */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#d4af37] font-semibold">
                  Paso 4: Datos de contacto
                </p>
                <button
                  onClick={() => setStep(3)}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Cambiar hora
                </button>
              </div>

              {/* Summary Card */}
              <div className="p-3.5 rounded-xl bg-[#141824] border border-white/5 space-y-1 text-xs text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Servicio:</span>
                  <span className="font-semibold text-white">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Barbero:</span>
                  <span className="font-semibold text-white">{selectedBarber?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Fecha y Hora:</span>
                  <span className="font-semibold text-[#f4d171]">
                    {selectedDate} a las {selectedTime} hrs
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-white/5">
                  <span className="text-neutral-400">Total a pagar:</span>
                  <span className="font-bold text-white text-sm">
                    {selectedService && formatPrice(selectedService.price)}
                  </span>
                </div>
              </div>

              {/* Form fields */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Nombre y Apellido *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Marcelo Díaz"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0f16] border border-white/10 text-white text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-400 block mb-1">
                    Teléfono / WhatsApp * (para confirmación por SMS o WhatsApp)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+56 9 1234 5678"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0f16] border border-white/10 text-white text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Notas especiales (opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej: Deseo perfilado fino, primera vez en Galanor..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0f16] border border-white/10 text-white text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div className="pt-3">
                <button
                  disabled={!clientName.trim() || !clientPhone.trim()}
                  onClick={handleFinishBooking}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5a93c] to-[#b48332] text-[#090a0f] font-bold text-sm shadow-xl shadow-[#d4af37]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Confirmar y Agendar Cita
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Confirmación Exitosa */}
          {step === 5 && createdApt && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f4d171] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-[#d4af37]" />
              </div>

              <div>
                <h4 className="text-xl font-bold font-serif text-white">¡Reserva Exitosa!</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Hemos agendado tu turno y enviado los detalles a tu WhatsApp.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141824] border border-white/5 text-left text-xs space-y-2 max-w-sm mx-auto">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Código de cita:</span>
                  <span className="font-mono text-[#f4d171] uppercase font-bold">{createdApt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Cliente:</span>
                  <span className="text-white font-medium">{createdApt.clientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Servicio:</span>
                  <span className="text-white font-medium">{createdApt.serviceName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Barbero:</span>
                  <span className="text-white font-medium">{createdApt.barberName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Fecha y Hora:</span>
                  <span className="text-[#f4d171] font-semibold">
                    {createdApt.date} a las {createdApt.time} hrs
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleReset}
                  className="px-8 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-white text-sm font-semibold transition-all"
                >
                  Listo, cerrar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

