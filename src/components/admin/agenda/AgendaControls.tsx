"use client";

import React from "react";
import { Barber } from "@/types/models";
import { AgendaViewMode, AgendaFilterState } from "./agendaTypes";
import { formatDateISO } from "./agendaUtils";

interface AgendaControlsProps {
  currentDate: Date;
  dateLabel: string;
  viewMode: AgendaViewMode;
  onNavigate: (direction: -1 | 1) => void;
  onJumpToday: () => void;
  onDateChange: (newDate: Date) => void;
  barbers: Barber[];
  filters: AgendaFilterState;
  onFiltersChange: (newFilters: AgendaFilterState) => void;
}

export function AgendaControls({
  currentDate,
  dateLabel,
  viewMode,
  onNavigate,
  onJumpToday,
  onDateChange,
  barbers,
  filters,
  onFiltersChange,
}: AgendaControlsProps) {
  const isFilterActive =
    filters.searchTerm !== "" ||
    filters.barberId !== "all" ||
    filters.status !== "all";

  const handleClearFilters = () => {
    onFiltersChange({
      barberId: "all",
      status: "all",
      searchTerm: "",
    });
  };

  const isoValue = formatDateISO(currentDate);

  const handleNativeDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const parts = e.target.value.split("-");
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      onDateChange(new Date(y, m, d, 12, 0, 0));
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-4 shadow-sm">
      {/* Top Row: Date Navigation & Fast Jump */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#4f4537]/20">
        <div className="flex items-center gap-2">
          {/* Previous Button */}
          <button
            onClick={() => onNavigate(-1)}
            aria-label="Período anterior"
            className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-[#e5e1e4] flex items-center justify-center transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>

          {/* Hoy Button */}
          <button
            onClick={onJumpToday}
            className="px-3.5 h-9 rounded-xl bg-[#201f21] hover:bg-[#f3be65]/10 hover:text-[#f3be65] active:scale-95 border border-[#4f4537]/30 text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-all"
          >
            <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
              today
            </span>
            <span>Hoy</span>
          </button>

          {/* Next Button */}
          <button
            onClick={() => onNavigate(1)}
            aria-label="Período siguiente"
            className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-[#e5e1e4] flex items-center justify-center transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>

          {/* Current Period Label */}
          <div className="ml-2">
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#f3be65] tracking-wide">
              {dateLabel}
            </h2>
            <span className="text-[11px] text-[#9c8f7e] block -mt-0.5 capitalize">
              Vista: {viewMode}
            </span>
          </div>
        </div>

        {/* Date Jump Native Input */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#d3c4b2] cursor-pointer hover:border-[#f3be65]/50 transition-all">
            <span className="material-symbols-outlined text-[17px] text-[#f3be65]">
              event
            </span>
            <span className="hidden sm:inline">Ir a fecha:</span>
            <input
              type="date"
              value={isoValue}
              onChange={handleNativeDateInput}
              className="bg-transparent text-[#e5e1e4] text-xs font-mono focus:outline-none cursor-pointer [color-scheme:dark]"
            />
          </label>
        </div>
      </div>

      {/* Bottom Row: Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search Input */}
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9c8f7e] text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar por cliente o teléfono..."
            value={filters.searchTerm}
            onChange={(e) =>
              onFiltersChange({ ...filters, searchTerm: e.target.value })
            }
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e] focus:outline-none focus:border-[#f3be65] transition-all"
          />
          {filters.searchTerm && (
            <button
              onClick={() => onFiltersChange({ ...filters, searchTerm: "" })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9c8f7e] hover:text-[#e5e1e4]"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        {/* Barber Filter */}
        <div>
          <select
            value={filters.barberId}
            onChange={(e) =>
              onFiltersChange({ ...filters, barberId: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
          >
            <option value="all">Todos los barberos ({barbers.length})</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.role.split("&")[0].trim()})
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={filters.status}
            onChange={(e) =>
              onFiltersChange({ ...filters, status: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
          >
            <option value="all">Todos los estados</option>
            <option value="confirmed">Confirmadas</option>
            <option value="completed">Atendidas</option>
            <option value="cancelled">Canceladas</option>
            <option value="pending">Pendientes</option>
          </select>
        </div>

        {/* Active Filters Clear Button */}
        <div className="flex items-center">
          {isFilterActive ? (
            <button
              onClick={handleClearFilters}
              className="w-full h-full py-2 px-3 rounded-xl bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/30 text-xs text-[#f87171] font-medium flex items-center justify-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
              <span>Limpiar Filtros</span>
            </button>
          ) : (
            <div className="text-[11px] text-[#9c8f7e] flex items-center gap-1.5 px-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
              <span>Mostrando todos los registros del período</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

