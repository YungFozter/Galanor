"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import {
  getStatusStyle,
  useIsMounted,
  getAppointmentDelay,
  calculateEndTime,
} from "./agendaUtils";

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

  // Delay detection
  const delayInfo = getAppointmentDelay(
    appointment.time,
    appointment.date,
    appointment.status,
    isMounted
  );

  // Smart WhatsApp logic
  const cleanPhone = (appointment.clientPhone || "").replace(/\D/g, "");
  let waLink: string | null = null;
  if (
    appointment.status !== "completed" &&
    appointment.status !== "cancelled" &&
    appointment.status !== "in_progress" &&
    cleanPhone
  ) {
    const waMessage = delayInfo.isDelayed
      ? `Hola ${appointment.clientName}, te escribimos de Galanor Barber Studio respecto a tu cita de hoy a las ${appointment.time} (${appointment.serviceName || "Servicio"}). ¿Todo en orden con tu llegada? ¡Te estamos esperando!`
      : `Hola ${appointment.clientName}, te escribimos desde Galanor Barber Studio para confirmar los detalles de tu cita el día ${appointment.date} a las ${appointment.time} (${appointment.serviceName || "Corte de Autor"}). ¡Te esperamos!`;
    waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`;
  }
  const telLink = cleanPhone ? `tel:+${cleanPhone}` : null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#1b1b1d] border border-[#4f4537]/40 w-full sm:max-w-2xl lg:max-w-3xl rounded-t-3xl sm:rounded-3xl flex flex-col justify-between shadow-2xl overflow-hidden max-h-[92dvh] transform-gpu will-change-transform will-change-scroll overscroll-contain transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Indicator Bar */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-[#4f4537]/60" />
        </div>

        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-[#4f4537]/25 flex items-center justify-between bg-[#131315] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#201f21] border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65] shrink-0">
              <span className="material-symbols-outlined text-[22px]">
                event_available
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4] truncate">
                  Ficha Operativa de Cita
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-[#201f21] text-[10px] font-mono text-[#f3be65] border border-[#4f4537]/40 shrink-0">
                  {appointment.id}
                </span>
              </div>
              <span className="text-[11px] text-[#9c8f7e] block truncate mt-0.5">
                Galanor Barber Studio • Gestión de Turnos en Salón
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

        {/* Scrollable Content Body (60-120 FPS accelerated) */}
        <div className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto scrollbar-thin min-h-0 [overscroll-behavior:contain]">
          {/* Top Banner: Status, Horario & Retraso */}
          <div className="p-4 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                Horario Reservado
              </span>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span
                  className={`font-mono text-lg sm:text-xl font-bold ${
                    delayInfo.isDelayed ? "text-[#f87171]" : "text-[#f3be65]"
                  }`}
                >
                  {appointment.time} – {calculateEndTime(appointment.time, 45)} hrs
                </span>
                <span className="text-xs text-[#e5e1e4] font-medium">
                  ({appointment.date})
                </span>
                {delayInfo.isDelayed && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ef4444]/20 text-[#f87171] border border-[#ef4444]/40 animate-pulse"
                    title={`Retraso acumulado de ${delayInfo.label}`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-ping" />
                    <span>Atrasado ({delayInfo.label})</span>
                  </span>
                )}
              </div>
            </div>

            <div className="self-start sm:self-auto">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  delayInfo.isDelayed
                    ? "bg-[#ef4444]/20 text-[#f87171] border-[#ef4444]/45"
                    : `${style.bg} ${style.text} ${style.border}`
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    delayInfo.isDelayed ? "bg-[#ef4444] animate-ping" : style.dot
                  }`}
                />
                <span>{delayInfo.isDelayed ? `Demorado (${delayInfo.label})` : style.label}</span>
              </span>
            </div>
          </div>

          {/* 2-Column Bento Grid on Desktop for Horizontal Balance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box 1: Client Information & Quick Contact */}
            <div className="p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-[#4f4537]/20">
                  <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                      person
                    </span>
                    Perfil del Cliente
                  </span>
                  {appointment.origin === "walkin" || appointment.clientPhone === "N/A" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f3be65]/15 text-[#f3be65] border border-[#f3be65]/35">
                      <span className="material-symbols-outlined text-[12px]">bolt</span>
                      <span>Presencial</span>
                    </span>
                  ) : appointment.origin === "phone" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#c084fc]/15 text-[#c084fc] border border-[#c084fc]/35">
                      <span className="material-symbols-outlined text-[12px]">call</span>
                      <span>Llamada</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35">
                      <span className="material-symbols-outlined text-[12px]">language</span>
                      <span>Cita Web</span>
                    </span>
                  )}
                </div>

                <div className="mt-2.5">
                  <h4 className="text-base font-bold text-[#e5e1e4]">
                    {appointment.clientName}
                  </h4>
                  <p className="text-xs text-[#d3c4b2] mt-0.5 font-mono">
                    {appointment.clientPhone}
                  </p>
                  {appointment.clientEmail && (
                    <p className="text-xs text-[#9c8f7e] mt-0.5">
                      {appointment.clientEmail}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                {/* Contact CTA buttons */}
                <div className="flex items-center gap-2">
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 rounded-xl bg-[#22c55e]/15 hover:bg-[#22c55e]/25 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                      <span>WhatsApp</span>
                    </a>
                  )}
                  {telLink && (
                    <a
                      href={telLink}
                      className="py-2 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#e5e1e4] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">call</span>
                      <span>Llamar</span>
                    </a>
                  )}
                </div>

                {/* Direct Link to Clients Dossier */}
                <Link
                  href={`/admin/clientes?search=${encodeURIComponent(appointment.clientName)}`}
                  className="w-full py-2 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/25 text-[11px] text-[#f3be65] hover:text-[#ffb77b] flex items-center justify-between font-medium transition-all group"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">badge</span>
                    <span>Ver ficha y sellos en Clientes</span>
                  </span>
                  <span className="material-symbols-outlined text-[14px] group-hover:translate-x-0.5 transition-transform">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            {/* Box 2: Specialist & Service Details */}
            <div className="p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-[#4f4537]/20">
                  <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                      content_cut
                    </span>
                    Servicio & Especialista
                  </span>
                  <span className="font-mono text-base font-bold text-[#f3be65]">
                    {formatPrice(appointment.price)}
                  </span>
                </div>

                <div className="mt-2.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#e5e1e4]">
                    {appointment.serviceName || "Corte de Autor"}
                  </h4>
                  <span className="text-xs text-[#9c8f7e] block mt-0.5">
                    Duración estándar: ~45 min
                  </span>
                </div>
              </div>

              {/* Barber / Chair Details */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center gap-3">
                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#353437] border border-[#f3be65]/30 shrink-0">
                  {barber?.avatar && !avatarError ? (
                    <Image
                      src={barber.avatar}
                      alt={barber.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-xs text-[#f3be65]">
                      {appointment.barberName?.slice(0, 2).toUpperCase() || "BA"}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-[#9c8f7e] uppercase tracking-wide block">
                    Sillón de Atención
                  </span>
                  <h5 className="text-xs sm:text-sm font-semibold text-[#e5e1e4] truncate">
                    {appointment.barberName || barber?.name || "Barbero"}
                  </h5>
                  <span className="text-[11px] text-[#f3be65] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">chair</span>
                    {barber?.chairName || "Silla 01"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes / Special Requests */}
          {appointment.notes && (
            <div className="p-3.5 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                  stylus_note
                </span>
                Notas y Preferencias Registradas
              </span>
              <p className="text-xs text-[#d3c4b2] italic leading-relaxed pt-0.5">
                &ldquo;{appointment.notes}&rdquo;
              </p>
            </div>
          )}

          {/* Lifecycle Status Transitions */}
          <div className="space-y-2 pt-1">
            <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
              Actualizar Estado del Ciclo de Atención
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Sentar en silla */}
              {(appointment.status === "confirmed" || appointment.status === "pending") && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(appointment.id, "in_progress");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#f3be65]/20 hover:bg-[#f3be65]/30 border border-[#f3be65]/40 text-[#f3be65] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  title="Sentar cliente en la silla del barbero para iniciar atención"
                >
                  <span className="material-symbols-outlined text-[17px]">chair</span>
                  <span>Sentar en Silla</span>
                </button>
              )}

              {/* Cobrar y Finalizar */}
              {appointment.status !== "completed" && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(appointment.id, "completed");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#22c55e]/15 hover:bg-[#22c55e]/25 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Completar servicio, liberar silla y registrar cobro en caja"
                >
                  <span className="material-symbols-outlined text-[17px]">payments</span>
                  <span>Cobrar / Salir</span>
                </button>
              )}

              {/* Volver a Espera */}
              {(appointment.status === "in_progress" || appointment.status === "completed") && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(appointment.id, "confirmed");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#f59e0b]/15 hover:bg-[#f59e0b]/25 border border-[#f59e0b]/30 text-[#f59e0b] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">schedule</span>
                  <span>Volver a Espera</span>
                </button>
              )}

              {/* Cancelar turno */}
              {appointment.status !== "cancelled" && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(appointment.id, "cancelled");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#ef4444]/15 hover:bg-[#ef4444]/25 border border-[#ef4444]/30 text-[#f87171] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">close</span>
                  <span>Cancelar Cita</span>
                </button>
              )}

              {/* Reactivar turno */}
              {appointment.status === "cancelled" && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(appointment.id, "confirmed");
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 border border-[#38bdf8]/30 text-[#38bdf8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">replay</span>
                  <span>Reactivar Cita</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Actions Footer */}
        <div className="p-4 sm:p-5 border-t border-[#4f4537]/25 bg-[#131315] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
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
            className="p-2.5 px-3.5 rounded-xl bg-[#201f21] hover:bg-red-500/20 text-[#9c8f7e] hover:text-red-400 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Eliminar cita permanentemente"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            <span className="hidden sm:inline">Eliminar Cita</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onEdit(appointment);
                onClose();
              }}
              className="py-2.5 px-4 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-colors cursor-pointer border border-[#4f4537]/30"
            >
              <span className="material-symbols-outlined text-[17px] text-[#f3be65]">edit</span>
              <span>Editar Cita</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs font-bold transition-all shadow-md cursor-pointer"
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
