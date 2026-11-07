"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { getStatusStyle, useIsMounted } from "./agendaUtils";

interface AgendaAppointmentDetailDrawerProps {
  appointment: Appointment | null;
  barbers: Barber[];
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: Appointment["status"]) => void;
  onEdit: (appointment: Appointment) => void;
  onDelete: (id: string) => void;
}

export function AgendaAppointmentDetailDrawer({
  appointment,
  barbers,
  onClose,
  onUpdateStatus,
  onEdit,
  onDelete,
}: AgendaAppointmentDetailDrawerProps) {
  const [avatarError, setAvatarError] = useState(false);
  const isMounted = useIsMounted();

  useEffect(() => {
    if (!appointment) return;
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
  }, [appointment, onClose]);

  if (!isMounted || !appointment) return null;

  const style = getStatusStyle(appointment.status);
  const barber = barbers.find((b) => b.id === appointment.barberId);

  const cleanPhone = (appointment.clientPhone || "").replace(/\D/g, "");
  const waMessage = `Hola ${appointment.clientName}, te escribimos desde Galanor Barber Studio para confirmar los detalles de tu cita el día ${appointment.date} a las ${appointment.time} (${appointment.serviceName || "Corte de Autor"}). ¡Te esperamos!`;
  const waLink = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}` : null;
  const telLink = cleanPhone ? `tel:+${cleanPhone}` : null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center sm:justify-end p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#1b1b1d] border border-[#4f4537]/40 w-full sm:max-w-md h-full sm:h-auto sm:max-h-[92vh] sm:rounded-3xl flex flex-col justify-between shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-[#4f4537]/20 flex items-center justify-between bg-[#131315] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-[#f3be65] text-[22px] shrink-0">
              event_available
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4] truncate">
                Ficha del Turno
              </h3>
              <span className="text-[11px] font-mono text-[#9c8f7e] block truncate">
                ID: {appointment.id}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#e5e1e4] flex items-center justify-center transition-colors shrink-0"
            title="Cerrar ficha"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto scrollbar-thin min-h-0">
          {/* Status & Date Highlights */}
          <div className="p-4 rounded-2xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-[#9c8f7e] block">Horario Agendado</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono text-base font-bold text-[#f3be65]">
                  {appointment.time} hrs
                </span>
                <span className="text-xs text-[#e5e1e4]">({appointment.date})</span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
            >
              <span className={`w-2 h-2 rounded-full ${style.dot}`} />
              <span>{style.label}</span>
            </span>
          </div>

          {/* Client Info Block */}
          <div className="p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-3">
            <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
              Información del Cliente
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-[#e5e1e4]">
                  {appointment.clientName}
                </h4>
                {appointment.origin === "walkin" || appointment.clientPhone === "N/A" ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f3be65]/15 text-[#f3be65] border border-[#f3be65]/30">
                    <span className="material-symbols-outlined text-[12px]">bolt</span>
                    <span>Presencial</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30">
                    <span className="material-symbols-outlined text-[12px]">language</span>
                    <span>Cita Web</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#d3c4b2] mt-0.5">{appointment.clientPhone}</p>
              {appointment.clientEmail && (
                <p className="text-xs text-[#9c8f7e] mt-0.5">{appointment.clientEmail}</p>
              )}
            </div>

            {/* Quick Contact Buttons */}
            <div className="flex items-center gap-2 pt-1">
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-xl bg-[#22c55e]/15 hover:bg-[#22c55e]/25 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[17px]">chat</span>
                  <span>WhatsApp</span>
                </a>
              )}
              {telLink && (
                <a
                  href={telLink}
                  className="py-2 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#e5e1e4] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[17px]">call</span>
                  <span>Llamar</span>
                </a>
              )}
            </div>
          </div>

          {/* Service & Barber Block */}
          <div className="p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-3">
            <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
              Servicio & Especialista
            </span>

            <div className="flex items-center justify-between pb-3 border-b border-[#4f4537]/20">
              <div>
                <span className="text-sm font-semibold text-[#e5e1e4] block">
                  {appointment.serviceName || "Corte de Autor"}
                </span>
                <span className="text-xs text-[#9c8f7e]">Duración aprox: 45 min</span>
              </div>
              <span className="font-mono text-base font-bold text-[#f3be65]">
                {formatPrice(appointment.price)}
              </span>
            </div>

            {/* Barber info */}
            <div className="flex items-center gap-3 pt-1">
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#201f21] border border-[#4f4537]/40 shrink-0">
                {barber?.avatar && !avatarError ? (
                  <Image
                    src={barber.avatar}
                    alt={barber.name}
                    fill
                    sizes="40px"
                    className="object-cover"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-xs text-[#f3be65]">
                    {appointment.barberName?.slice(0, 2).toUpperCase() || "BA"}
                  </div>
                )}
              </div>
              <div>
                <span className="text-xs text-[#9c8f7e] block">Atendido por:</span>
                <h5 className="text-sm font-semibold text-[#e5e1e4]">
                  {appointment.barberName || barber?.name || "Barbero"}
                </h5>
              </div>
            </div>
          </div>

          {/* Notes */}
          {appointment.notes && (
            <div className="p-3.5 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                Notas y Preferencias
              </span>
              <p className="text-xs text-[#d3c4b2] italic">
                &ldquo;{appointment.notes}&rdquo;
              </p>
            </div>
          )}

          {/* Status Transitions */}
          <div className="space-y-2 pt-1">
            <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
              Cambiar Estado
            </span>
            <div className="grid grid-cols-2 gap-2">
              {appointment.status !== "completed" && (
                <button
                  onClick={() => {
                    onUpdateStatus(appointment.id, "completed");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#22c55e]/15 hover:bg-[#22c55e]/25 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Marcar Atendida</span>
                </button>
              )}

              {appointment.status !== "confirmed" && (
                <button
                  onClick={() => {
                    onUpdateStatus(appointment.id, "confirmed");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#f3be65]/15 hover:bg-[#f3be65]/25 border border-[#f3be65]/30 text-[#f3be65] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>Confirmar</span>
                </button>
              )}

              {appointment.status !== "cancelled" && (
                <button
                  onClick={() => {
                    onUpdateStatus(appointment.id, "cancelled");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#ef4444]/15 hover:bg-[#ef4444]/25 border border-[#ef4444]/30 text-[#f87171] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  <span>Cancelar Cita</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Actions Footer */}
        <div className="p-4 border-t border-[#4f4537]/20 bg-[#131315] flex items-center justify-between gap-3">
          <button
            onClick={() => {
              if (
                confirm(
                  `¿Estás seguro de eliminar permanentemente la cita de ${appointment.clientName}?`
                )
              ) {
                onDelete(appointment.id);
                onClose();
              }
            }}
            className="p-2.5 rounded-xl bg-[#201f21] hover:bg-red-500/20 text-[#9c8f7e] hover:text-red-400 text-xs font-medium flex items-center gap-1 transition-colors"
            title="Eliminar cita"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            <span className="hidden sm:inline">Eliminar</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onEdit(appointment);
                onClose();
              }}
              className="py-2.5 px-4 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]">edit</span>
              <span>Editar</span>
            </button>

            <button
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs font-bold transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

