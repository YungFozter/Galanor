"use client";

import React, { useState, useEffect } from "react";
import { Barber } from "@/types/models";
import { formatDateISO } from "./agendaUtils";
import { toast } from "sonner";

interface AgendaBlockSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  barbers: Barber[];
  currentDate: Date;
  onBlockSlot: (payload: {
    barberId: string;
    date: string;
    startTime: string;
    endTime: string;
    reason: string;
  }) => Promise<void> | void;
}

export const AgendaBlockSlotModal: React.FC<AgendaBlockSlotModalProps> = ({
  isOpen,
  onClose,
  barbers,
  currentDate,
  onBlockSlot,
}) => {
  const [selectedBarberId, setSelectedBarberId] = useState<string>("all");
  const [dateStr, setDateStr] = useState<string>(() => formatDateISO(currentDate));
  const [startTime, setStartTime] = useState<string>("13:00");
  const [endTime, setEndTime] = useState<string>("14:00");
  const [reason, setReason] = useState<string>("Almuerzo del equipo");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDateStr(formatDateISO(currentDate));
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
    }
  }, [isOpen, currentDate, onClose]);

  if (!isOpen) return null;

  const PRESET_REASONS = [
    "🍽️ Almuerzo del equipo",
    "🧼 Desinfección y limpieza profunda",
    "🔧 Mantenimiento de sillón / herramientas",
    "📚 Capacitación de visagismo",
    "⚠️ Permiso administrativo",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime) {
      toast.error("Por favor especifica el horario de inicio y fin");
      return;
    }
    if (startTime >= endTime) {
      toast.error("La hora de inicio debe ser anterior a la hora de fin");
      return;
    }

    try {
      setIsSubmitting(true);
      await onBlockSlot({
        barberId: selectedBarberId,
        date: dateStr,
        startTime,
        endTime,
        reason: reason.trim() || "Bloqueo operativo",
      });
      toast.success("Horario bloqueado en la agenda", {
        description: `${startTime} a ${endTime} • ${reason}`,
      });
      onClose();
    } catch {
      toast.error("Error al aplicar el bloqueo");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1b1d] rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 flex flex-col gap-4 border border-[#4f4537]/35 max-h-[92dvh] overflow-y-auto transform-gpu"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#4f4537]/20">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[24px]">
              event_busy
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
                Bloquear Horario de Atención
              </h3>
              <span className="text-[11px] text-[#9c8f7e]">
                Inhabilita turnos para recesos o mantenimiento
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] flex items-center justify-center text-[#9c8f7e] hover:text-[#e5e1e4] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {/* Barber Selection */}
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] mb-1.5 block">
              Especialista / Silla a Bloquear
            </label>
            <select
              value={selectedBarberId}
              onChange={(e) => setSelectedBarberId(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-[#131315] text-[#e5e1e4] text-xs sm:text-sm border border-[#4f4537]/30 focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
            >
              <option value="all">🏢 Toda la barbería (Todas las sillas)</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.chairName || "Silla"})
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] mb-1.5 block">
              Fecha de Aplicación
            </label>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-[#131315] text-[#e5e1e4] text-xs sm:text-sm border border-[#4f4537]/30 focus:outline-none focus:border-[#f3be65] font-mono [color-scheme:dark]"
              required
            />
          </div>

          {/* Time Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] mb-1.5 block">
                Desde (Inicio)
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#131315] text-[#e5e1e4] text-xs sm:text-sm border border-[#4f4537]/30 focus:outline-none focus:border-[#f3be65] font-mono [color-scheme:dark]"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] mb-1.5 block">
                Hasta (Fin)
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#131315] text-[#e5e1e4] text-xs sm:text-sm border border-[#4f4537]/30 focus:outline-none focus:border-[#f3be65] font-mono [color-scheme:dark]"
                required
              />
            </div>
          </div>

          {/* Preset Reason Chips */}
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] mb-1.5 block">
              Motivo del Bloqueo
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PRESET_REASONS.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setReason(p.replace(/^[^\s]+\s/, ""))}
                  className="px-2.5 py-1 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[11px] text-[#d3c4b2] border border-[#4f4537]/25 hover:border-[#f3be65]/40 transition-all text-left"
                >
                  {p}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej: Almuerzo del equipo, desinfección, etc."
              className="w-full h-11 px-3 rounded-xl bg-[#131315] text-[#e5e1e4] placeholder-[#9c8f7e]/60 text-xs sm:text-sm border border-[#4f4537]/30 focus:outline-none focus:border-[#f3be65]"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#4f4537]/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#9c8f7e] hover:text-[#e5e1e4] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]">lock_clock</span>
              <span>{isSubmitting ? "Bloqueando..." : "Aplicar Bloqueo"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
