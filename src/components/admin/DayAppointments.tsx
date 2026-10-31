"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Appointment } from "@/types/models";
import { formatPrice } from "@/lib/utils";

interface DayAppointmentsProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, newStatus: Appointment["status"]) => Promise<void> | void;
}

type AppointmentFilter = "all" | "pending" | "completed" | "cancelled";

export default function DayAppointments({
  appointments,
  onUpdateStatus,
}: DayAppointmentsProps) {
  const [filter, setFilter] = useState<AppointmentFilter>("all");
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isUpdatingId, setIsUpdatingId] = useState<string | null>(null);

  // Status counters
  const counts = {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === "confirmed" || a.status === "pending").length,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
  };

  // Filtered list
  const filteredAppointments = appointments.filter((a) => {
    if (filter === "all") return true;
    if (filter === "pending") return a.status === "confirmed" || a.status === "pending";
    if (filter === "completed") return a.status === "completed";
    if (filter === "cancelled") return a.status === "cancelled";
    return true;
  });

  // Identify current or next upcoming appointment
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  let activeOrNextAppointmentId: string | null = null;
  const pendingAppointments = appointments
    .filter((a) => a.status === "confirmed" || a.status === "pending")
    .map((a) => {
      const [h, m] = (a.time || "00:00").split(":").map(Number);
      const slotMinutes = (h || 0) * 60 + (m || 0);
      return { ...a, slotMinutes };
    })
    .sort((a, b) => a.slotMinutes - b.slotMinutes);

  // Check if any slot is happening right now (within +/- 30 min)
  const currentSlot = pendingAppointments.find(
    (a) => Math.abs(a.slotMinutes - currentMinutes) <= 35
  );
  if (currentSlot) {
    activeOrNextAppointmentId = currentSlot.id;
  } else {
    // Immediate next upcoming today
    const nextSlot = pendingAppointments.find((a) => a.slotMinutes > currentMinutes);
    if (nextSlot) {
      activeOrNextAppointmentId = nextSlot.id;
    }
  }

  const handleStatusChange = async (id: string, newStatus: Appointment["status"]) => {
    setIsUpdatingId(id);
    setActiveMenuId(null);
    try {
      await onUpdateStatus(id, newStatus);
    } finally {
      setIsUpdatingId(null);
    }
  };

  const getWhatsAppLink = (apt: Appointment) => {
    if (!apt.clientPhone) return null;
    const cleanPhone = apt.clientPhone.replace(/\D/g, "");
    if (!cleanPhone) return null;

    const message = `Hola ${apt.clientName}, te recordamos tu cita en la barbería para hoy a las ${apt.time} (${apt.serviceName || "Corte de cabello"}). ¡Te esperamos!`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden shadow-lg">
      {/* Header with Title and Filter Chips */}
      <div className="p-4 sm:p-5 border-b border-[#4f4537]/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
              calendar_view_day
            </span>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4]">
              Turnos del Día ({appointments.length})
            </h3>
          </div>
          <p className="text-xs text-[#9c8f7e] mt-0.5">
            Agenda operativa en tiempo real con aislamiento individual de salón
          </p>
        </div>

        {/* Filter Pills & Calendar Link */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex p-1 bg-[#201f21] rounded-xl border border-[#4f4537]/20">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "all"
                  ? "bg-[#2a2a2c] text-[#f3be65] font-semibold shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              Todos ({counts.all})
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "pending"
                  ? "bg-[#f59e0b]/20 text-[#f59e0b] font-semibold border border-[#f59e0b]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]"></span>
              Por Atender ({counts.pending})
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "completed"
                  ? "bg-[#22c55e]/20 text-[#22c55e] font-semibold border border-[#22c55e]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
              Atendidas ({counts.completed})
            </button>
            <button
              onClick={() => setFilter("cancelled")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "cancelled"
                  ? "bg-[#ef4444]/20 text-[#f87171] font-semibold border border-[#ef4444]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]"></span>
              Canceladas ({counts.cancelled})
            </button>
          </div>

          <Link
            href="/admin/agenda"
            className="text-xs text-[#f3be65] hover:text-[#ffb77b] hover:underline flex items-center gap-1 px-2.5 py-1.5 font-medium transition-colors"
          >
            <span>Ver agenda completa</span>
            <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Appointments List Body */}
      {filteredAppointments.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <span className="material-symbols-outlined text-[#4f4537] text-[42px] block mb-2">
            event_busy
          </span>
          <p className="text-sm text-[#9c8f7e]">
            No hay turnos con este filtro para la jornada de hoy.
          </p>
          {filter !== "all" && (
            <button
              onClick={() => setFilter("all")}
              className="mt-3 text-xs text-[#f3be65] underline hover:text-[#ffb77b]"
            >
              Ver todos los turnos del día
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[#4f4537]/20">
          {filteredAppointments.map((apt) => {
            const isHighlighted = apt.id === activeOrNextAppointmentId;
            const isMenuOpen = activeMenuId === apt.id;
            const isUpdating = isUpdatingId === apt.id;
            const waLink = getWhatsAppLink(apt);

            const isPending = apt.status === "confirmed" || apt.status === "pending";
            const isCompleted = apt.status === "completed";
            const isCancelled = apt.status === "cancelled";

            return (
              <div
                key={apt.id}
                className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-200 ${
                  isHighlighted
                    ? "bg-gradient-to-r from-[#201f21] via-[#282116]/40 to-[#201f21] border-l-4 border-l-[#f3be65]"
                    : "hover:bg-[#201f21]/60"
                }`}
              >
                {/* Left Side: Time Badge + Client & Service Info */}
                <div className="flex items-start sm:items-center gap-3.5">
                  {/* Time Badge */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-16 text-center font-mono font-bold text-sm py-2 rounded-xl border transition-all ${
                        isHighlighted
                          ? "text-[#f3be65] bg-[#221c13] border-[#f3be65]/40 shadow-[0_0_12px_rgba(243,190,101,0.2)]"
                          : "text-[#d3c4b2] bg-[#131315] border-[#4f4537]/30"
                      }`}
                    >
                      {apt.time}
                    </div>
                    {isHighlighted && isPending && (
                      <span className="text-[10px] text-[#f3be65] font-semibold mt-1 tracking-tight uppercase">
                        Siguiente
                      </span>
                    )}
                  </div>

                  {/* Client and Service metadata */}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[#e5e1e4] text-sm sm:text-base">
                        {apt.clientName}
                      </span>
                      {apt.clientPhone && (
                        <span className="text-xs text-[#9c8f7e] font-mono hidden sm:inline">
                          ({apt.clientPhone})
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-[#9c8f7e] flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[#d3c4b2] font-medium">{apt.serviceName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-[#f3be65]">
                        <span className="material-symbols-outlined text-[14px]">person</span>
                        <span>{apt.barberName}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Price, Status Pill, and Actions */}
                <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t border-[#4f4537]/15 md:border-t-0">
                  {/* Price */}
                  <span className="font-bold text-[#e5e1e4] text-sm sm:text-base tracking-tight">
                    {formatPrice(apt.price)}
                  </span>

                  {/* Semantic Status Badge */}
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-semibold border transition-all ${
                      isPending
                        ? "bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]"
                        : isCompleted
                        ? "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30 shadow-[0_0_8px_rgba(34,197,94,0.15)]"
                        : "bg-[#ef4444]/15 text-[#f87171] border-[#ef4444]/30"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPending
                          ? "bg-[#f59e0b] animate-pulse"
                          : isCompleted
                          ? "bg-[#22c55e]"
                          : "bg-[#ef4444]"
                      }`}
                    ></span>
                    <span>
                      {isPending
                        ? apt.status === "confirmed"
                          ? "Confirmada"
                          : "Pendiente"
                        : isCompleted
                        ? "Atendida"
                        : "Cancelada"}
                    </span>
                  </span>

                  {/* Actions Group */}
                  <div className="flex items-center gap-1.5">
                    {/* Primary Action: Atender Button (if pending) */}
                    {isPending && (
                      <button
                        onClick={() => handleStatusChange(apt.id, "completed")}
                        disabled={isUpdating}
                        className="px-3 py-1.5 rounded-xl bg-[#22c55e]/20 hover:bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/40 text-xs font-semibold transition-all flex items-center gap-1 disabled:opacity-50"
                        title="Marcar como atendido y sumar a ingresos"
                      >
                        <span className="material-symbols-outlined text-[15px]">check</span>
                        <span>Atender</span>
                      </button>
                    )}

                    {/* WhatsApp Shortcut (if phone is available) */}
                    {waLink && (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-xl bg-[#201f21] hover:bg-[#25D366]/20 text-[#9c8f7e] hover:text-[#25D366] border border-[#4f4537]/25 hover:border-[#25D366]/40 flex items-center justify-center transition-all"
                        title="Enviar recordatorio por WhatsApp"
                      >
                        <span className="material-symbols-outlined text-[16px]">chat</span>
                      </a>
                    )}

                    {/* Quick Options Menu (3 dots) */}
                    <div className="relative">
                      <button
                        onClick={() => setActiveMenuId(isMenuOpen ? null : apt.id)}
                        className="w-8 h-8 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/25 flex items-center justify-center transition-colors"
                        title="Más opciones del turno"
                      >
                        <span className="material-symbols-outlined text-[17px]">more_vert</span>
                      </button>

                      {/* Dropdown Menu */}
                      {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl bg-[#201f21] border border-[#4f4537]/40 shadow-2xl py-1.5 z-20 text-xs animate-fade-in">
                          <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#9c8f7e] tracking-wider border-b border-[#4f4537]/20">
                            Gestionar Cita
                          </div>

                          {!isCompleted && (
                            <button
                              onClick={() => handleStatusChange(apt.id, "completed")}
                              className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#22c55e] flex items-center gap-2"
                            >
                              <span className="material-symbols-outlined text-[14px]">check</span>
                              Marcar Atendida
                            </button>
                          )}

                          {!isPending && (
                            <button
                              onClick={() => handleStatusChange(apt.id, "confirmed")}
                              className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f59e0b] flex items-center gap-2"
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                schedule
                              </span>
                              Reabrir / Confirmada
                            </button>
                          )}

                          {!isCancelled && (
                            <button
                              onClick={() => handleStatusChange(apt.id, "cancelled")}
                              className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f87171] flex items-center gap-2"
                            >
                              <span className="material-symbols-outlined text-[14px]">close</span>
                              Cancelar Turno
                            </button>
                          )}

                          <div className="my-1 border-t border-[#4f4537]/20"></div>

                          <Link
                            href={`/admin/agenda`}
                            className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#d3c4b2] flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                            Editar en Agenda
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

