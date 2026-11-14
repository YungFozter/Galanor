"use client";

import React from "react";
import { SalonSettingsForm } from "./configuracionTypes";

interface ConfiguracionSalonSectionProps {
  form: SalonSettingsForm;
  onFormChange: (field: keyof SalonSettingsForm, value: string | number | boolean) => void;
}

export const ConfiguracionSalonSection: React.FC<ConfiguracionSalonSectionProps> = ({
  form,
  onFormChange,
}) => {
  const maxCapacityPerDay = (form.chairsCount || 4) * 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Studio Identity Form (7 cols) */}
      <div className="lg:col-span-7 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="pb-3 border-b border-[#4f4537]/20">
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">store</span>
            Identidad del Salón
          </span>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4] mt-0.5">
            Parámetros de Marca & Operación
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[11px] uppercase font-semibold text-[#9c8f7e] block mb-1.5">
              Nombre Comercial de la Barbería
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => onFormChange("name", e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all font-semibold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] uppercase font-semibold text-[#9c8f7e] block mb-1.5">
                Sillones / Puestos de Trabajo
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={form.chairsCount}
                  onChange={(e) => onFormChange("chairsCount", parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] font-mono focus:outline-none focus:border-[#f3be65] transition-all"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#9c8f7e]">
                  sillones
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase font-semibold text-[#9c8f7e] block mb-1.5">
                Anticipación Mínima de Reserva
              </label>
              <select
                value={form.minAdvanceBookingHours || 1}
                onChange={(e) => onFormChange("minAdvanceBookingHours", parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
              >
                <option value={1}>1 hora de antelación</option>
                <option value={2}>2 horas de antelación</option>
                <option value={4}>4 horas de antelación</option>
                <option value={24}>24 horas (1 día antes)</option>
              </select>
            </div>
          </div>

          {/* Online Booking Policies */}
          <div className="pt-3 border-t border-[#4f4537]/20 space-y-3">
            <span className="text-[11px] uppercase font-semibold text-[#f3be65] block">
              Políticas de Autogestión Web
            </span>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 text-xs text-[#e5e1e4] cursor-pointer">
              <input
                type="checkbox"
                checked={form.onlineBookingEnabled !== false}
                onChange={(e) => onFormChange("onlineBookingEnabled", e.target.checked)}
                className="w-4 h-4 rounded bg-[#131315] border border-[#4f4537]/40 text-[#f3be65] focus:ring-0 cursor-pointer"
              />
              <div>
                <span className="font-semibold block">Permitir Reservas Públicas en Línea</span>
                <span className="text-[10px] text-[#9c8f7e] block">
                  Los clientes pueden reservar desde /[slug]/reservar en tiempo real.
                </span>
              </div>
            </label>

            <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between text-xs">
              <span className="text-[#d3c4b2]">Límite de cancelación sin recargo:</span>
              <span className="font-mono text-[#f3be65] font-semibold">Hasta 2 horas antes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Capacity & Salon Bento (5 cols) */}
      <div className="lg:col-span-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="pb-3 border-b border-[#4f4537]/20 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold block">
              Capacidad Operativa
            </span>
            <h4 className="font-display text-base font-semibold text-[#e5e1e4]">
              Rendimiento de Sillones
            </h4>
          </div>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65]">
            <span className="material-symbols-outlined text-[18px]">chair</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-[#9c8f7e] uppercase block">Puestos de Corte Activos</span>
              <span className="font-display text-2xl font-bold text-[#f3be65]">
                {form.chairsCount || 4} sillones
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#9c8f7e] uppercase block">Capacidad Máxima</span>
              <span className="font-mono text-xs font-semibold text-[#22c55e]">
                ~{maxCapacityPerDay} turnos/día
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-2 text-xs">
            <span className="font-semibold text-[#e5e1e4] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[#f3be65] text-[16px]">verified</span>
              Asignación en Agenda
            </span>
            <p className="text-[11px] text-[#9c8f7e] leading-relaxed">
              Cada sillón configurado se mapea directamente como una columna de atención en la vista diaria de la Agenda y en el cronograma Gantt de especialistas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
