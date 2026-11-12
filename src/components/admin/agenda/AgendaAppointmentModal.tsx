"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Appointment, AppointmentOrigin, Barber, Client, Service } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { AGENDA_TIME_SLOTS, formatDateISO, useIsMounted, calculateEndTime } from "./agendaUtils";

interface AgendaAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  barbers: Barber[];
  services: Service[];
  existingAppointments?: Appointment[];
  editingAppointment?: Appointment | null;
  initialSlot?: { dateStr: string; time: string; barberId: string } | null;
  onSave: (payload: Partial<Appointment>) => Promise<boolean | void>;
}

interface FormInnerProps {
  onClose: () => void;
  barbers: Barber[];
  services: Service[];
  existingAppointments?: Appointment[];
  editingAppointment?: Appointment | null;
  initialSlot?: { dateStr: string; time: string; barberId: string } | null;
  onSave: (payload: Partial<Appointment>) => Promise<boolean | void>;
}

function AgendaAppointmentFormInner({
  onClose,
  barbers,
  services,
  existingAppointments,
  editingAppointment,
  initialSlot,
  onSave,
}: FormInnerProps) {
  const isEditing = Boolean(editingAppointment);

  const [clientName, setClientName] = useState(editingAppointment?.clientName || "");
  const [clientPhone, setClientPhone] = useState(editingAppointment?.clientPhone || "");
  const [clientEmail, setClientEmail] = useState(editingAppointment?.clientEmail || "");

  const [serviceId, setServiceId] = useState(() => {
    return editingAppointment?.serviceId || services[0]?.id || "";
  });

  const [barberId, setBarberId] = useState(() => {
    return (
      editingAppointment?.barberId ||
      initialSlot?.barberId ||
      barbers[0]?.id ||
      ""
    );
  });

  const [date, setDate] = useState(() => {
    return (
      editingAppointment?.date ||
      initialSlot?.dateStr ||
      formatDateISO(new Date())
    );
  });

  const [time, setTime] = useState(() => {
    return editingAppointment?.time || initialSlot?.time || "10:00";
  });

  const [price, setPrice] = useState<number>(() => {
    if (editingAppointment?.price) return Number(editingAppointment.price);
    const serv = services[0];
    return serv?.price || 60;
  });

  const [status, setStatus] = useState<Appointment["status"]>(
    editingAppointment?.status || "confirmed"
  );
  const [origin, setOrigin] = useState<AppointmentOrigin>(
    editingAppointment?.origin || (isEditing ? "web" : "walkin")
  );
  const [notes, setNotes] = useState(editingAppointment?.notes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [existingClients, setExistingClients] = useState<Client[]>([]);
  const [showClientSuggestions, setShowClientSuggestions] = useState(false);

  useEffect(() => {
    fetch("/api/clients")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setExistingClients(data);
      })
      .catch(() => {});
  }, []);

  const filteredClientSuggestions = clientName.trim().length >= 2
    ? existingClients.filter(
        (c) =>
          c.name.toLowerCase().includes(clientName.toLowerCase()) ||
          c.phone.includes(clientName)
      ).slice(0, 4)
    : [];

  const handleSelectClient = (c: Client) => {
    setClientName(c.name);
    setClientPhone(c.phone);
    if (c.email) setClientEmail(c.email);
    setShowClientSuggestions(false);
  };

  const conflictAppointment = existingAppointments?.find(
    (a) =>
      a.date === date &&
      a.time === time &&
      a.barberId === barberId &&
      a.status !== "cancelled" &&
      (!editingAppointment || a.id !== editingAppointment.id)
  );

  const selectedService = services.find((s) => s.id === serviceId);
  const duration = selectedService?.durationMinutes || 45;
  const calculatedEndTime = calculateEndTime(time, duration);

  const handleServiceChange = (newServiceId: string) => {
    setServiceId(newServiceId);
    const serv = services.find((s) => s.id === newServiceId);
    if (serv) {
      setPrice(serv.price);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalPhone = clientPhone.trim() || (origin === "walkin" ? "N/A" : "");
    if (!clientName.trim() || !finalPhone || !serviceId || !barberId) {
      setErrorMessage("Por favor completa los campos requeridos (nombre, teléfono, servicio y barbero).");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const serv = services.find((s) => s.id === serviceId);
    const barb = barbers.find((b) => b.id === barberId);

    const payload: Partial<Appointment> = {
      ...(isEditing && editingAppointment ? { id: editingAppointment.id } : {}),
      clientName: clientName.trim(),
      clientPhone: finalPhone,
      clientEmail: clientEmail.trim() || undefined,
      serviceId,
      serviceName: serv?.name || "Servicio",
      barberId,
      barberName: barb?.name || "Barbero",
      date,
      time,
      price: Number(price) || 0,
      status,
      origin,
      notes: notes.trim() || undefined,
    };

    try {
      await onSave(payload);
      onClose();
    } catch {
      setErrorMessage("Ocurrió un error al guardar los cambios.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#f3be65] text-[22px]">
            {isEditing ? "edit_calendar" : "add_circle"}
          </span>
          <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
            {isEditing ? "Editar Cita Agendada" : "Nueva Cita Manual"}
          </h3>
        </div>
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="text-[#9c8f7e] hover:text-[#e5e1e4] p-1 rounded-lg hover:bg-[#201f21] transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-[#ef4444]/15 border border-[#ef4444]/30 text-[#f87171] text-xs flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Client Name */}
        <div className="relative">
          <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
            Nombre Completo del Cliente *
          </label>
          <input
            type="text"
            required
            placeholder="Ej: Marcelo Díaz"
            value={clientName}
            onFocus={() => setShowClientSuggestions(true)}
            onChange={(e) => {
              setClientName(e.target.value);
              setShowClientSuggestions(true);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all"
          />

          {/* Autocomplete suggestions for registered clients */}
          {showClientSuggestions && filteredClientSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-[#1e1d20] border border-[#f3be65]/40 rounded-xl shadow-2xl p-1.5 space-y-1">
              <div className="px-2 py-1 text-[10px] text-[#f3be65] uppercase font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">person_search</span>
                <span>Clientes Registrados en Salón:</span>
              </div>
              {filteredClientSuggestions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectClient(c)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#2a292d] flex items-center justify-between text-xs text-[#e5e1e4] transition-colors cursor-pointer group"
                >
                  <div>
                    <span className="font-semibold group-hover:text-[#f3be65] transition-colors">
                      {c.name}
                    </span>
                    <span className="text-[11px] text-[#9c8f7e] block">{c.phone}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f3be65]/15 text-[#f3be65] border border-[#f3be65]/30 font-medium">
                    {c.totalVisits || 1} visitas
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Client Phone & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-[#d3c4b2] font-medium">
                Teléfono / WhatsApp *
              </label>
              {origin === "walkin" && (
                <button
                  type="button"
                  onClick={() => setClientPhone("N/A")}
                  className="text-[10px] text-[#f3be65] hover:underline cursor-pointer"
                >
                  Sin teléfono (Walk-in)
                </button>
              )}
            </div>
            <input
              type="tel"
              required={origin !== "walkin"}
              placeholder={origin === "walkin" ? "+591 ... o 'N/A'" : "+591 7123 4567"}
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all"
            />
          </div>
          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
              Correo Electrónico (opcional)
            </label>
            <input
              type="email"
              placeholder="cliente@ejemplo.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all"
            />
          </div>
        </div>

        {/* Canal de Origen */}
        <div>
          <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
            Canal de Origen del Turno
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setOrigin("walkin")}
              className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                origin === "walkin"
                  ? "bg-[#f59e0b]/20 text-[#fbbf24] border-[#f59e0b]/50 shadow-sm"
                  : "bg-[#131315] text-[#9c8f7e] border-[#4f4537]/30 hover:text-[#e5e1e4]"
              }`}
            >
              <span>⚡</span>
              <span>Presencial</span>
            </button>
            <button
              type="button"
              onClick={() => setOrigin("phone")}
              className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                origin === "phone"
                  ? "bg-[#38bdf8]/20 text-[#38bdf8] border-[#38bdf8]/50 shadow-sm"
                  : "bg-[#131315] text-[#9c8f7e] border-[#4f4537]/30 hover:text-[#e5e1e4]"
              }`}
            >
              <span>📞</span>
              <span>Llamada</span>
            </button>
            <button
              type="button"
              onClick={() => setOrigin("web")}
              className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                origin === "web"
                  ? "bg-[#0284c7]/20 text-[#38bdf8] border-[#0284c7]/50 shadow-sm"
                  : "bg-[#131315] text-[#9c8f7e] border-[#4f4537]/30 hover:text-[#e5e1e4]"
              }`}
            >
              <span>🌐</span>
              <span>Cita Web</span>
            </button>
          </div>
        </div>

        {/* Service & Barber Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
              Servicio *
            </label>
            <select
              required
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
            >
              <option value="">Seleccionar servicio</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatPrice(s.price)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
              Barbero Asignado *
            </label>
            <select
              required
              value={barberId}
              onChange={(e) => setBarberId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
            >
              <option value="">Seleccionar barbero</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.role.split("&")[0].trim()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date, Time & Price */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
              Fecha *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
              Hora *
            </label>
            <select
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all font-mono"
            >
              {AGENDA_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot} hrs
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
              Precio (Bs.)
            </label>
            <input
              type="number"
              min="0"
              step="5"
              required
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all font-mono font-bold"
            />
          </div>
        </div>

        {/* Schedule & Duration Estimation Band */}
        <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
              timelapse
            </span>
            <span className="text-[#9c8f7e]">
              Duración prevista:{" "}
              <strong className="text-[#e5e1e4] font-semibold">{duration} min</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] bg-[#131315] px-2.5 py-1 rounded-lg border border-[#4f4537]/30">
            <span className="text-[#f3be65] font-bold">{time}</span>
            <span className="text-[#9c8f7e]">➔</span>
            <span className="text-[#22c55e] font-bold">{calculatedEndTime} hrs</span>
          </div>
        </div>

        {/* Conflict / Overlap Alert Banner */}
        {conflictAppointment && (
          <div className="p-3 rounded-xl bg-[#f59e0b]/15 border border-[#f59e0b]/40 text-[#fbbf24] text-xs flex items-start gap-2.5 animate-pulse">
            <span className="material-symbols-outlined text-[18px] shrink-0 text-[#f59e0b]">
              warning
            </span>
            <div>
              <strong className="block text-[#f3be65]">Aviso de Sobreturno:</strong>
              <p className="mt-0.5 leading-relaxed text-[#e5e1e4]">
                {barbers.find((b) => b.id === barberId)?.name || "El barbero"} ya tiene asignada una cita a las{" "}
                <span className="font-mono font-bold text-[#f3be65]">{time} hrs</span> ({conflictAppointment.clientName} • {conflictAppointment.serviceName || "Servicio"}). Al guardar, se registrará como sobreturno simultáneo.
              </p>
            </div>
          </div>
        )}

        {/* Status Selection */}
        <div>
          <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
            Estado del Turno
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: "confirmed", label: "En Espera" },
                { id: "in_progress", label: "En Silla" },
                { id: "completed", label: "Atendido" },
                { id: "cancelled", label: "Cancelado" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatus(st.id)}
                className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                  status === st.id
                    ? "bg-[#f3be65] text-[#432c00] border-[#f3be65] shadow-md shadow-[#f3be65]/20 font-bold"
                    : "bg-[#131315] text-[#9c8f7e] border-[#4f4537]/30 hover:text-[#e5e1e4]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs text-[#d3c4b2] block mb-1 font-medium">
            Notas u Observaciones del Cliente
          </label>
          <textarea
            rows={2}
            placeholder="Preferencias del cliente, estilo solicitado o alergias..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all resize-none"
          />
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs font-semibold text-[#d3c4b2] hover:text-[#e5e1e4] transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs font-bold shadow-md shadow-[#d4a24c]/20 transition-all flex items-center gap-1.5"
          >
            {isSubmitting ? (
              <span>Guardando...</span>
            ) : (
              <>
                <span className="material-symbols-outlined text-[17px]">check</span>
                <span>{isEditing ? "Guardar Cambios" : "Confirmar Turno"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AgendaAppointmentModal({
  isOpen,
  onClose,
  barbers,
  services,
  existingAppointments,
  editingAppointment,
  initialSlot,
  onSave,
}: AgendaAppointmentModalProps) {
  const isMounted = useIsMounted();

  // Lock background scroll when open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !isMounted) return null;

  const formKey = editingAppointment
    ? `edit-${editingAppointment.id}`
    : initialSlot
    ? `slot-${initialSlot.dateStr}-${initialSlot.time}-${initialSlot.barberId}`
    : "new-manual";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg">
        <AgendaAppointmentFormInner
          key={formKey}
          onClose={onClose}
          barbers={barbers}
          services={services}
          existingAppointments={existingAppointments}
          editingAppointment={editingAppointment}
          initialSlot={initialSlot}
          onSave={onSave}
        />
      </div>
    </div>,
    document.body
  );
}
