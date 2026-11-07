"use client";

import React, { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useNewAttentionModal, AttentionModalTab } from "./NewAttentionModalContext";
import { formatPrice } from "@/lib/utils";
import { AGENDA_TIME_SLOTS, formatDateISO } from "./agenda/agendaUtils";
import { Appointment } from "@/types/models";

function subscribeMounted() {
  return () => {};
}

function getMountedSnapshot() {
  return true;
}

function getServerMountedSnapshot() {
  return false;
}

export function NewAttentionModal() {
  const isMounted = useSyncExternalStore(
    subscribeMounted,
    getMountedSnapshot,
    getServerMountedSnapshot
  );

  const {
    isOpen,
    activeTab,
    barbers,
    services,
    editingAppointment,
    initialSlot,
    closeModal,
    setActiveTab,
  } = useNewAttentionModal();

  if (!isMounted || !isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="attention-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div
        onClick={closeModal}
        className="fixed inset-0 -z-10 cursor-pointer"
        aria-hidden="true"
      />
      <NewAttentionFormInner
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        barbers={barbers}
        services={services}
        editingAppointment={editingAppointment}
        initialSlot={initialSlot}
        onClose={closeModal}
      />
    </div>,
    document.body
  );
}

interface NewAttentionFormInnerProps {
  activeTab: AttentionModalTab;
  setActiveTab: (tab: AttentionModalTab) => void;
  barbers: ReturnType<typeof useNewAttentionModal>["barbers"];
  services: ReturnType<typeof useNewAttentionModal>["services"];
  editingAppointment: Appointment | null;
  initialSlot: ReturnType<typeof useNewAttentionModal>["initialSlot"];
  onClose: () => void;
}

function NewAttentionFormInner({
  activeTab,
  setActiveTab,
  barbers,
  services,
  editingAppointment,
  initialSlot,
  onClose,
}: NewAttentionFormInnerProps) {
  const isEditing = Boolean(editingAppointment);

  const [clientName, setClientName] = useState(
    editingAppointment?.clientName || ""
  );
  const [clientPhone, setClientPhone] = useState(
    editingAppointment?.clientPhone === "N/A"
      ? ""
      : editingAppointment?.clientPhone || ""
  );
  const [clientEmail, setClientEmail] = useState(
    editingAppointment?.clientEmail || ""
  );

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

  // Current live time for walk-in
  const getNowFormatted = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const [date, setDate] = useState(() => {
    return (
      editingAppointment?.date ||
      initialSlot?.dateStr ||
      formatDateISO(new Date())
    );
  });

  const [time, setTime] = useState(() => {
    return (
      editingAppointment?.time ||
      initialSlot?.time ||
      (activeTab === "walkin" ? getNowFormatted() : "10:00")
    );
  });

  const [price, setPrice] = useState<number>(() => {
    if (editingAppointment?.price) return Number(editingAppointment.price);
    const serv = services[0];
    return serv?.price || 50;
  });

  const [status, setStatus] = useState<Appointment["status"]>(
    editingAppointment?.status ||
      (activeTab === "walkin" ? "in_progress" : "confirmed")
  );
  const [notes, setNotes] = useState(editingAppointment?.notes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Sync service price when serviceId changes
  const handleServiceChange = (newServiceId: string) => {
    setServiceId(newServiceId);
    const serv = services.find((s) => s.id === newServiceId);
    if (serv) {
      setPrice(serv.price);
    }
  };

  // Quick preset: Cliente Mostrador / Ocasional
  const handleSetWalkinCustomer = () => {
    setClientName("Cliente Mostrador");
    if (!clientPhone) setClientPhone("N/A");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientName.trim()) {
      setErrorMessage("Por favor ingresa el nombre del cliente o pulsa 'Cliente Mostrador'.");
      return;
    }

    if (activeTab === "scheduled" && !clientPhone.trim()) {
      setErrorMessage("Para citas programadas, el teléfono/WhatsApp es necesario para recordatorios.");
      return;
    }

    if (!serviceId) {
      setErrorMessage("Por favor selecciona un servicio.");
      return;
    }

    if (!barberId) {
      setErrorMessage("Por favor selecciona un barbero.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const serv = services.find((s) => s.id === serviceId);
    const barb = barbers.find((b) => b.id === barberId);

    const payload: Partial<Appointment> = {
      ...(isEditing && editingAppointment ? { id: editingAppointment.id } : {}),
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim() || "N/A",
      clientEmail: clientEmail.trim() || undefined,
      serviceId,
      serviceName: serv?.name || "Servicio",
      barberId,
      barberName: barb?.name || "Barbero",
      date: activeTab === "walkin" ? formatDateISO(new Date()) : date,
      time: activeTab === "walkin" ? getNowFormatted() : time,
      price: Number(price) || 0,
      status: activeTab === "walkin" ? status : status || "confirmed",
      origin: isEditing && editingAppointment?.origin ? editingAppointment.origin : activeTab === "walkin" ? "walkin" : "web",
      notes: notes.trim() || undefined,
    };

    try {
      const endpoint = "/api/appointments";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success || data.id || data.appointment) {
        // Dispatch global event so Dashboard, Timeline, and Agenda automatically refresh
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("galanor:appointment-updated", {
              detail: data.appointment || payload,
            })
          );
        }
        onClose();
      } else {
        setErrorMessage(data.error || "No se pudo guardar la atención.");
      }
    } catch {
      setErrorMessage("Ocurrió un error al guardar los cambios.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto scrollbar-thin text-[#e5e1e4]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#f3be65]/15 border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65] shadow-sm">
            <span className="material-symbols-outlined text-[20px]">
              {isEditing ? "edit_calendar" : activeTab === "walkin" ? "content_cut" : "event_available"}
            </span>
          </div>
          <div>
            <h3 id="attention-modal-title" className="font-display text-base sm:text-lg font-bold text-[#e5e1e4] leading-tight">
              {isEditing ? "Editar Atención" : "Registrar Nueva Atención"}
            </h3>
            <p className="text-[11px] text-[#9c8f7e]">
              Galanor Barber Studio • Control Operativo
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          type="button"
          className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#2a2a2c] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      {/* Mode Selector Tabs (Walk-in vs Scheduled) */}
      {!isEditing && (
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#131315] border border-[#4f4537]/25 text-xs font-semibold gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("walkin");
              setStatus("in_progress");
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all cursor-pointer ${
              activeTab === "walkin"
                ? "bg-gradient-to-r from-[#d4a24c] to-[#f3be65] text-[#2c1d02] shadow-md font-bold"
                : "text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21]"
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">bolt</span>
            <span>⚡ En Silla (Llegada)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("scheduled");
              setStatus("confirmed");
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all cursor-pointer ${
              activeTab === "scheduled"
                ? "bg-gradient-to-r from-[#d4a24c] to-[#f3be65] text-[#2c1d02] shadow-md font-bold"
                : "text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21]"
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">calendar_today</span>
            <span>📅 Cita Programada</span>
          </button>
        </div>
      )}

      {/* Walk-in Helper Banner */}
      {activeTab === "walkin" && !isEditing && (
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#22c55e]/10 border border-[#22c55e]/25 text-xs text-[#22c55e]">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[16px]">schedule</span>
            <span>Atención inmediata hoy • Registro al instante</span>
          </span>
          <span className="text-[11px] font-mono font-bold bg-[#22c55e]/20 px-2 py-0.5 rounded text-[#22c55e]">
            {getNowFormatted()} hrs
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-[#ef4444]/15 border border-[#ef4444]/40 text-[#f87171] rounded-xl text-xs flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Client Name + Quick Shortcut */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#d3c4b2]">
              Nombre del Cliente <span className="text-[#f3be65]">*</span>
            </label>
            {activeTab === "walkin" && (
              <button
                type="button"
                onClick={handleSetWalkinCustomer}
                className="text-[11px] font-medium text-[#f3be65] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[13px]">person_add</span>
                <span>+ Cliente Mostrador</span>
              </button>
            )}
          </div>
          <input
            type="text"
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Ej: Marcelo Díaz"
            className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e]/50 focus:border-[#f3be65] focus:outline-none transition-colors"
          />
        </div>

        {/* Client Phone & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#d3c4b2] flex items-center justify-between">
              <span>Teléfono / WhatsApp</span>
              {activeTab === "walkin" && (
                <span className="text-[10px] text-[#9c8f7e] font-normal">(Opcional)</span>
              )}
              {activeTab === "scheduled" && (
                <span className="text-[#f3be65]">*</span>
              )}
            </label>
            <input
              type="tel"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="+591 7123 4567"
              className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e]/50 focus:border-[#f3be65] focus:outline-none transition-colors font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#d3c4b2]">
              Correo (opcional)
            </label>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="cliente@ejemplo.com"
              className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e]/50 focus:border-[#f3be65] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Service and Barber */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#d3c4b2]">
              Servicio <span className="text-[#f3be65]">*</span>
            </label>
            <select
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#e5e1e4] focus:border-[#f3be65] focus:outline-none transition-colors"
            >
              {services.length === 0 && <option value="">Cargando servicios...</option>}
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatPrice(s.price)})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#d3c4b2]">
              Barbero Asignado <span className="text-[#f3be65]">*</span>
            </label>
            <select
              value={barberId}
              onChange={(e) => setBarberId(e.target.value)}
              className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#e5e1e4] focus:border-[#f3be65] focus:outline-none transition-colors"
            >
              {barbers.length === 0 && <option value="">Cargando barberos...</option>}
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date, Time & Price (shown for scheduled; simplified for walkin) */}
        {activeTab === "scheduled" ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#d3c4b2]">
                Fecha <span className="text-[#f3be65]">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-2.5 py-2 text-xs text-[#e5e1e4] focus:border-[#f3be65] focus:outline-none transition-colors font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#d3c4b2]">
                Hora <span className="text-[#f3be65]">*</span>
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-2.5 py-2 text-xs text-[#e5e1e4] focus:border-[#f3be65] focus:outline-none transition-colors font-mono"
              >
                {AGENDA_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} hrs
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#d3c4b2]">
                Precio (Bs.)
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#e5e1e4] focus:border-[#f3be65] focus:outline-none transition-colors font-mono font-semibold"
              />
            </div>
          </div>
        ) : (
          /* Walk-in simplified price & status selector */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#131315] border border-[#4f4537]/25">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#d3c4b2]">
                Cobro / Precio (Bs.)
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="w-full bg-[#1b1b1d] border border-[#4f4537]/40 rounded-lg px-3 py-1.5 text-sm text-[#f3be65] font-bold font-mono focus:border-[#f3be65] focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#d3c4b2]">
                Estado de la Atención
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Appointment["status"])}
                className="w-full bg-[#1b1b1d] border border-[#4f4537]/40 rounded-lg px-2.5 py-1.5 text-xs text-[#e5e1e4] focus:border-[#f3be65] focus:outline-none transition-colors"
              >
                <option value="in_progress">✂️ En Atención (En Silla Ahora)</option>
                <option value="confirmed">⏱ Por Atender / En Espera</option>
                <option value="completed">💳 Cobrado y Finalizado</option>
              </select>
            </div>
          </div>
        )}

        {/* Notes (collapsible or short) */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#d3c4b2]">
            Notas u Observaciones (opcional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferencias del cliente, estilo o detalles del pago..."
            className="w-full bg-[#131315] border border-[#4f4537]/40 rounded-xl px-3 py-2 text-xs text-[#e5e1e4] placeholder-[#9c8f7e]/50 focus:border-[#f3be65] focus:outline-none transition-colors"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#4f4537]/20">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#d3c4b2] hover:text-[#e5e1e4] hover:bg-[#201f21] transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#2c1d02] text-xs sm:text-sm font-bold shadow-lg shadow-[#d4a24c]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isSubmitting ? "hourglass_empty" : "check"}
            </span>
            <span>
              {isSubmitting
                ? "Guardando..."
                : isEditing
                ? "Actualizar Atención"
                : activeTab === "walkin"
                ? `Registrar Atención (${formatPrice(price)})`
                : "Confirmar Turno"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
