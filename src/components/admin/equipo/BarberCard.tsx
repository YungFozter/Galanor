"use client";

import React, { useState } from "react";
import { Barber } from "@/types/models";
import { BarberWorkStatus, SHIFT_DEFINITIONS } from "@/types/barberTeam";
import { toast } from "sonner";

interface BarberCardProps {
  barber: Barber;
  onViewProfile: (barber: Barber) => void;
  onEditProfile: (barber: Barber) => void;
  onStatusChange: (barberId: string, newStatus: BarberWorkStatus) => Promise<void> | void;
  canEdit?: boolean;
  canChangeStatus?: boolean;
  isCurrentBarber?: boolean;
}

export const BarberCard: React.FC<BarberCardProps> = ({
  barber,
  onViewProfile,
  onEditProfile,
  onStatusChange,
  canEdit = true,
  canChangeStatus = true,
  isCurrentBarber = false,
}) => {
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);

  const status = barber.status || "available";
  const chairName = barber.chairName || barber.chairId || "Silla Asignada";
  const shiftType = barber.shiftType || "full";
  const shiftDef = SHIFT_DEFINITIONS[shiftType] || SHIFT_DEFINITIONS.full;
  const shiftHours = barber.shiftHours || shiftDef.hours;

  const phone = barber.phone || "+591 7000 0000";
  const cleanPhone = phone.replace(/[^0-9]/g, "");

  // Pre-formatted WhatsApp link for direct communication
  const whatsappMessage = encodeURIComponent(
    `Hola ${barber.name}, te escribo desde la administración de Galanor respecto a tu turno en ${chairName}.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${whatsappMessage}`;

  const handleStatusSelect = async (newStatus: BarberWorkStatus) => {
    setIsStatusMenuOpen(false);
    if (newStatus === status) return;

    try {
      setIsUpdatingStatus(true);
      await onStatusChange(barber.id, newStatus);
      const labels: Record<BarberWorkStatus, string> = {
        available: "Disponible",
        busy: "En Servicio",
        away: "En Pausa",
        off_duty: "Fuera de Turno",
      };
      toast.success(`Estado de ${barber.name} cambiado a "${labels[newStatus]}"`);
    } catch {
      toast.error("Error al actualizar estado del barbero");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Turn counts and indicators
  const turnCount = status === "off_duty" ? "0 / 0" : status === "busy" ? "7 / 8" : "6 / 8";
  const turnLabel =
    status === "off_duty"
      ? "Turno concluido"
      : status === "busy"
      ? "En servicio ahora"
      : "Disponible en silla";

  const isBusy = status === "busy";
  const isOffDuty = status === "off_duty";

  return (
    <div
      className={`group relative rounded-2xl bg-[#1b1b1d] border p-5 flex flex-col justify-between transition-colors duration-150 shadow-md ${
        isCurrentBarber ? "ring-2 ring-[#f3be65]/60 shadow-lg shadow-[#f3be65]/10" : ""
      } ${
        isBusy
          ? "border-[#d4a24c]/50 shadow-[0_0_24px_-4px_rgba(212,162,76,0.22)] hover:shadow-[0_0_28px_-2px_rgba(212,162,76,0.35)]"
          : isOffDuty
          ? "border-[#4f4537]/20 opacity-85 hover:opacity-100 hover:border-[#4f4537]/40"
          : "border-[#4f4537]/30 hover:border-[#f3be65]/40 hover:shadow-xl hover:shadow-[#d4a24c]/5"
      }`}
    >
      <div className="flex flex-col gap-3.5">
        {/* Top Card Row: Chair + Shift Badge + Interactive Status */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="px-2.5 py-1 rounded-lg bg-[#201f21] border border-[#4f4537]/30 text-[#f3be65] text-[11px] font-semibold tracking-wider uppercase truncate">
              {chairName}
            </span>

            {isCurrentBarber && (
              <span className="px-2 py-0.5 rounded-md bg-[#f3be65]/20 text-[#f3be65] border border-[#f3be65]/40 text-[10px] font-bold uppercase tracking-wider">
                Tú
              </span>
            )}

            {/* Shift Badge: Mañana / Tarde / Completa */}
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border flex items-center gap-1 shrink-0 ${
                shiftType === "morning"
                  ? "bg-amber-400/10 text-amber-300 border-amber-400/30"
                  : shiftType === "afternoon"
                  ? "bg-indigo-400/10 text-indigo-300 border-indigo-400/30"
                  : shiftType === "flexible"
                  ? "bg-purple-400/10 text-purple-300 border-purple-400/30"
                  : "bg-[#201f21] text-[#d3c4b2] border-[#4f4537]/30"
              }`}
              title={`Franja de turno: ${shiftHours}`}
            >
              <span className="material-symbols-outlined text-[12px]">
                {shiftDef.icon}
              </span>
              <span>{shiftDef.shortLabel}</span>
            </span>
          </div>

          {/* Interactive Live Status Pill with Quick Dropdown */}
          <div className="relative">
            <button
              type="button"
              disabled={isUpdatingStatus || !canChangeStatus}
              onClick={() => {
                if (canChangeStatus) setIsStatusMenuOpen(!isStatusMenuOpen);
              }}
              title={
                canChangeStatus
                  ? "Cambiar estado en vivo (Click para opciones)"
                  : "Estado en vivo (Solo lectura)"
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                canChangeStatus ? "cursor-pointer" : "cursor-default opacity-85"
              } ${
                status === "busy"
                  ? "bg-amber-400/10 text-amber-400 border-amber-400/30 hover:bg-amber-400/20"
                  : status === "away"
                  ? "bg-orange-400/10 text-orange-400 border-orange-400/30 hover:bg-orange-400/20"
                  : status === "off_duty"
                  ? "bg-[#353437]/50 text-[#9c8f7e] border-[#4f4537]/40 hover:bg-[#353437]"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  status === "busy"
                    ? "bg-amber-400 animate-ping"
                    : status === "away"
                    ? "bg-orange-400"
                    : status === "off_duty"
                    ? "bg-[#9c8f7e]"
                    : "bg-emerald-400"
                }`}
              ></span>
              <span>
                {isUpdatingStatus
                  ? "..."
                  : status === "busy"
                  ? "En Servicio"
                  : status === "away"
                  ? "En Pausa"
                  : status === "off_duty"
                  ? "Fuera de Turno"
                  : "Disponible"}
              </span>
              <span className="material-symbols-outlined text-[13px] text-inherit opacity-70">
                arrow_drop_down
              </span>
            </button>

            {/* Status Change Dropdown Menu */}
            {isStatusMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsStatusMenuOpen(false)}
                ></div>
                <div className="absolute right-0 top-8 z-50 w-44 rounded-xl bg-[#201f21] border border-[#4f4537]/50 shadow-2xl p-1.5 space-y-1 text-xs">
                  <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold border-b border-[#4f4537]/20">
                    Cambiar Estado
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStatusSelect("available")}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#2a2a2c] text-emerald-400 flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>🟢 Disponible</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusSelect("busy")}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#2a2a2c] text-amber-400 flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>🟡 En Servicio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusSelect("away")}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#2a2a2c] text-orange-400 flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                    <span>⏸️ En Pausa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusSelect("off_duty")}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#2a2a2c] text-[#9c8f7e] flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#9c8f7e]"></span>
                    <span>⚪ Fuera de Turno</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Shift Schedule Banner (Shared Chair info) */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 text-[11px] text-[#9c8f7e]">
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[14px] text-[#f3be65]">
              schedule
            </span>
            <span>Turno: <strong className="text-[#e5e1e4] font-mono">{shiftHours}</strong></span>
          </span>
          {shiftType === "morning" && (
            <span className="text-[10px] text-amber-400 font-medium">
              Relevo a las 14:30
            </span>
          )}
          {shiftType === "afternoon" && (
            <span className="text-[10px] text-indigo-400 font-medium">
              Toma silla 14:30
            </span>
          )}
          {shiftType === "full" && (
            <span className="text-[10px] text-emerald-400 font-medium">
              Puesto Fijo
            </span>
          )}
        </div>

        {/* Profile Info */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <img
              src={barber.avatar}
              alt={barber.name}
              loading="lazy"
              decoding="async"
              className={`w-16 h-16 rounded-2xl object-cover border shadow-inner ${
                status === "busy"
                  ? "border-[#d4a24c] ring-2 ring-[#d4a24c]/30"
                  : status === "off_duty"
                  ? "border-[#4f4537]/30 grayscale-[25%]"
                  : "border-[#4f4537]/40"
              }`}
            />
            {/* Online Status Dot */}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#1b1b1d] flex items-center justify-center">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  status === "busy"
                    ? "bg-amber-400"
                    : status === "away"
                    ? "bg-orange-400"
                    : status === "off_duty"
                    ? "bg-[#9c8f7e]"
                    : "bg-emerald-400"
                }`}
              ></span>
            </div>
          </div>

          <div className="flex flex-col min-w-0 flex-1">
            <h3
              onClick={() => onViewProfile(barber)}
              className="font-serif text-lg font-semibold text-[#e5e1e4] truncate hover:text-[#f3be65] transition-colors cursor-pointer"
            >
              {barber.name}
            </h3>
            <p className="text-xs text-[#d4a24c] font-medium truncate">{barber.role}</p>

            <div className="flex items-center gap-1.5 mt-1 text-[#9c8f7e] text-xs truncate">
              <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                content_cut
              </span>
              <span className="truncate">
                {barber.specialties?.[0] || "Estilismo Masculino"}
              </span>
            </div>

            {/* Quick Contact Line */}
            {barber.phone && (
              <div className="flex items-center gap-2 mt-1 text-[11px] text-[#9c8f7e]">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#25D366] hover:underline"
                  title="Abrir chat de WhatsApp directo"
                >
                  <span className="material-symbols-outlined text-[13px]">chat</span>
                  <span>WhatsApp</span>
                </a>
                <span>•</span>
                <a
                  href={`tel:${cleanPhone}`}
                  className="hover:text-[#e5e1e4] transition-colors"
                  title="Llamar al barbero"
                >
                  {barber.phone}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Operational Metrics Container (3 Columns) */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 text-xs">
          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e]">
                Turnos Hoy
              </span>
              {isBusy && (
                <a
                  href={`/admin/agenda?barberId=${barber.id}`}
                  className="text-[10px] text-[#f3be65] hover:underline flex items-center gap-0.5"
                  title="Ver cita en agenda"
                >
                  <span>Cita</span>
                  <span className="material-symbols-outlined text-[11px]">open_in_new</span>
                </a>
              )}
            </div>
            <span className="font-serif text-sm font-semibold text-[#e5e1e4] mt-0.5">
              {turnCount}
            </span>
            <span
              className={`text-[10px] truncate ${
                status === "busy"
                  ? "text-amber-400 font-medium"
                  : status === "off_duty"
                  ? "text-[#9c8f7e]"
                  : "text-emerald-400 font-medium"
              }`}
            >
              {turnLabel}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e]">Rating</span>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="font-serif text-sm font-semibold text-[#f3be65]">
                {barber.rating}
              </span>
              <span
                className="material-symbols-outlined text-[#f3be65] text-[13px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                star
              </span>
            </div>
            <span className="text-[10px] text-[#9c8f7e] truncate">
              {barber.reviewCount} res.
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e]">
              Comisión
            </span>
            <span className="font-serif text-sm font-semibold text-[#e5e1e4] mt-0.5">
              {barber.commissionRate || 50}%
            </span>
            <span className="text-[10px] text-[#ffdcc2] truncate">Sobre servicios</span>
          </div>
        </div>

        {/* Specialties Tags (Max 3 tags) */}
        <div className="flex flex-wrap gap-1.5">
          {barber.specialties?.slice(0, 3).map((spec, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-lg bg-[#131315] border border-[#4f4537]/30 text-[11px] text-[#d3c4b2] truncate max-w-[140px]"
            >
              {spec}
            </span>
          ))}
          {barber.specialties && barber.specialties.length > 3 && (
            <span className="px-1.5 py-0.5 rounded-lg bg-[#201f21] text-[10px] text-[#9c8f7e]">
              +{barber.specialties.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2 mt-4 pt-3 border-t border-[#4f4537]/20">
        <button
          type="button"
          onClick={() => onViewProfile(barber)}
          className="flex-1 min-w-[90px] flex items-center justify-center gap-1.5 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] hover:text-[#f3be65] text-xs font-semibold border border-[#4f4537]/30 transition-all cursor-pointer shadow-sm"
        >
          <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
            visibility
          </span>
          <span className="truncate">Ver Ficha</span>
        </button>

        {/* Direct Agenda Button */}
        <a
          href={`/admin/agenda?barberId=${barber.id}`}
          title={`Ver citas en agenda de ${barber.name}`}
          className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#f3be65] transition-all cursor-pointer shadow-sm"
        >
          <span className="material-symbols-outlined text-[17px]">calendar_month</span>
        </a>

        {/* Direct WhatsApp Action Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Enviar WhatsApp a ${barber.name}`}
          className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-[#201f21] hover:bg-[#25D366]/20 border border-[#4f4537]/30 text-[#25D366] transition-all cursor-pointer shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">chat</span>
        </a>

        {/* Edit Profile Action Button (Solo Jefe) */}
        {canEdit && (
          <button
            type="button"
            onClick={() => onEditProfile(barber)}
            title={`Editar datos de ${barber.name}`}
            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#f3be65] transition-all cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-[17px]">edit</span>
          </button>
        )}

        {/* Quick Shift Handover / Relevo de Silla Button */}
        {canChangeStatus && (
          <button
            type="button"
            onClick={() => {
              const nextStatus = status === "available" ? "off_duty" : "available";
              handleStatusSelect(nextStatus);
              toast.info(
                nextStatus === "available"
                  ? `${barber.name} activado en ${chairName} (Relevo)`
                  : `${barber.name} liberó ${chairName} (Fin de turno)`
              );
            }}
            title={
              status === "available"
                ? "Ceder/Liberar silla (Efectuar relevo)"
                : "Activar barbero en la silla (Iniciar turno)"
            }
            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#f3be65] transition-all cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">
              swap_horiz
            </span>
          </button>
        )}

        {/* Quick Pause / Play Toggle */}
        {canChangeStatus && (
          <button
            type="button"
            onClick={() =>
              handleStatusSelect(status === "available" ? "away" : "available")
            }
            title={
              status === "available"
                ? "Pausar disponibilidad temporal"
                : "Activar disponibilidad en turno"
            }
            className={`w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 transition-all cursor-pointer shadow-sm ${
              status === "available"
                ? "text-[#9c8f7e] hover:text-orange-400"
                : "text-emerald-400 hover:text-emerald-300"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {status === "available" ? "pause_circle" : "play_circle"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
