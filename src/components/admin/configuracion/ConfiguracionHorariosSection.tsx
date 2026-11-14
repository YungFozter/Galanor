"use client";

import React from "react";
import { BusinessHour } from "@/types/models";
import { toast } from "sonner";

interface ConfiguracionHorariosSectionProps {
  hours: BusinessHour[];
  onHourChange: (id: string, field: keyof BusinessHour, val: string | boolean) => void;
  onReplicateWeekdays: () => void;
}

export const ConfiguracionHorariosSection: React.FC<ConfiguracionHorariosSectionProps> = ({
  hours,
  onHourChange,
  onReplicateWeekdays,
}) => {
  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 flex flex-col gap-5 shadow-sm">
      {/* Top Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#4f4537]/20 gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">schedule</span>
            Horarios del Salón
          </span>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4] mt-0.5">
            Jornada Semanal de Atención
          </h3>
          <p className="text-xs text-[#9c8f7e] mt-0.5">
            Define la disponibilidad de las sillas para reservas online y citas presenciales.
          </p>
        </div>

        {/* Replicate Weekdays Button */}
        <button
          type="button"
          onClick={() => {
            onReplicateWeekdays();
            toast.success("Horario de Lunes replicado en días hábiles (Mar - Vie)");
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-[#f3be65] hover:text-[#ffb77b] border border-[#f3be65]/30 text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[16px]">content_copy</span>
          <span>Copiar a días hábiles (Mar - Vie)</span>
        </button>
      </div>

      {/* Days List */}
      <div className="space-y-3">
        {hours.map((h) => {
          const isClosed = Boolean(h.isClosed);

          return (
            <div
              key={h.id}
              className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isClosed
                  ? "bg-[#131315]/60 border-[#4f4537]/20 opacity-75"
                  : "bg-[#201f21] border-[#4f4537]/30 hover:border-[#f3be65]/40"
              }`}
            >
              {/* Day Identifier & Status Indicator */}
              <div className="flex items-center gap-3 min-w-[140px]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isClosed ? "bg-[#9c8f7e]" : "bg-[#22c55e] animate-pulse"
                  }`}
                />
                <div>
                  <h4 className="font-semibold text-xs sm:text-sm text-[#e5e1e4]">
                    {h.dayName}
                  </h4>
                  <span
                    className={`text-[10px] font-mono ${
                      isClosed ? "text-[#9c8f7e]" : "text-[#f3be65]"
                    }`}
                  >
                    {isClosed ? "Descanso / Cerrado" : "Abierto al público"}
                  </span>
                </div>
              </div>

              {/* Controls: Toggle Switch + Time Inputs */}
              <div className="flex items-center gap-3 flex-wrap">
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#d3c4b2]">
                  <input
                    type="checkbox"
                    checked={!isClosed}
                    onChange={(e) => onHourChange(h.id, "isClosed", !e.target.checked)}
                    className="w-4 h-4 rounded bg-[#131315] border border-[#4f4537]/40 text-[#f3be65] focus:ring-0 cursor-pointer"
                  />
                  <span className="font-medium">{isClosed ? "Cerrado" : "Abierto"}</span>
                </label>

                {!isClosed ? (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-[#131315] px-2.5 py-1.5 rounded-lg border border-[#4f4537]/30">
                      <span className="text-[10px] text-[#9c8f7e] uppercase font-mono">Desde</span>
                      <input
                        type="time"
                        value={h.openTime}
                        onChange={(e) => onHourChange(h.id, "openTime", e.target.value)}
                        className="bg-transparent text-xs text-[#e5e1e4] font-mono focus:outline-none [color-scheme:dark]"
                      />
                    </div>

                    <span className="text-xs text-[#9c8f7e]">a</span>

                    <div className="flex items-center gap-1.5 bg-[#131315] px-2.5 py-1.5 rounded-lg border border-[#4f4537]/30">
                      <span className="text-[10px] text-[#9c8f7e] uppercase font-mono">Hasta</span>
                      <input
                        type="time"
                        value={h.closeTime}
                        onChange={(e) => onHourChange(h.id, "closeTime", e.target.value)}
                        className="bg-transparent text-xs text-[#e5e1e4] font-mono focus:outline-none [color-scheme:dark]"
                      />
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-[#9c8f7e] italic px-3 py-1.5 rounded-lg bg-[#131315] border border-[#4f4537]/15">
                    No se admiten citas en este día
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Break Info Note */}
      <div className="p-3.5 rounded-xl bg-[#201f21]/60 border border-[#4f4537]/20 flex items-center gap-3 text-xs text-[#d3c4b2]">
        <span className="material-symbols-outlined text-[#f3be65] text-[20px] shrink-0">
          info
        </span>
        <p className="leading-relaxed">
          Los bloqueos específicos por almuerzo de barberos o sanitización de sillones pueden gestionarse puntualmente en el módulo de{" "}
          <strong className="text-[#f3be65]">Agenda & Citas</strong> sin necesidad de cerrar el salón completo.
        </p>
      </div>
    </div>
  );
};
