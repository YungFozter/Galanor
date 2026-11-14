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
  onRefresh?: () => Promise<void> | void;
  isRefreshing?: boolean;
  waitingCount?: number;
  isQueueOpen?: boolean;
  onToggleQueue?: () => void;
  onOpenBlockModal?: () => void;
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
  onRefresh,
  isRefreshing = false,
  waitingCount = 0,
  isQueueOpen = false,
  onToggleQueue,
  onOpenBlockModal,
}: AgendaControlsProps) {
  const isFilterActive =
    filters.searchTerm !== "" ||
    filters.barberId !== "all" ||
    filters.status !== "all" ||
    (Boolean(filters.origin) && filters.origin !== "all");

  const handleClearFilters = () => {
    onFiltersChange({
      barberId: "all",
      status: "all",
      origin: "all",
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
      {/* Top Row: Date Navigation, Period Label & Quick Action Tools */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#4f4537]/20">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap">
          {/* Previous Button */}
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Período anterior"
            className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-[#e5e1e4] flex items-center justify-center transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>

          {/* Hoy Button */}
          <button
            type="button"
            onClick={onJumpToday}
            className="px-3 h-9 rounded-xl bg-[#201f21] hover:bg-[#f3be65]/10 hover:text-[#f3be65] active:scale-95 border border-[#4f4537]/30 text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
              today
            </span>
            <span>Hoy</span>
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Período siguiente"
            className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-[#e5e1e4] flex items-center justify-center transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>

          {/* Current Period Label */}
          <div className="ml-1 sm:ml-2">
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#f3be65] tracking-wide leading-tight">
              {dateLabel}
            </h2>
            <span className="text-[11px] text-[#9c8f7e] block capitalize">
              Vista: {viewMode}
            </span>
          </div>
        </div>

        {/* Right side: Quick Drawer Toggle, Block Slot CTA, Sync & Print */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end flex-wrap sm:flex-nowrap">
          {/* Próximos en ingresar / Sala de espera Drawer Toggle */}
          {onToggleQueue && (
            <button
              type="button"
              onClick={onToggleQueue}
              className={`px-3 h-8 sm:h-9 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isQueueOpen
                  ? "bg-[#f3be65]/20 border-[#f3be65] text-[#f3be65] shadow-sm"
                  : "bg-[#201f21] hover:bg-[#2a2a2c] border-[#4f4537]/30 text-[#e5e1e4]"
              }`}
              title="Abrir o cerrar la sala de espera y próximos clientes"
            >
              <span className="material-symbols-outlined text-[17px] text-[#f3be65]">
                door_open
              </span>
              <span className="hidden sm:inline">Sala de Espera</span>
              {waitingCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#f3be65] text-[#432c00] text-[10px] font-bold">
                  {waitingCount}
                </span>
              )}
            </button>
          )}

          {/* Bloquear horario / Silla */}
          {onOpenBlockModal && (
            <button
              type="button"
              onClick={onOpenBlockModal}
              className="px-3 h-8 sm:h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-all cursor-pointer"
              title="Bloquear horario de atención por almuerzo, mantenimiento o desinfección"
            >
              <span className="material-symbols-outlined text-[17px] text-[#f3be65]">
                event_busy
              </span>
              <span className="hidden sm:inline">Bloquear Horario</span>
            </button>
          )}

          {/* Real-time Refresh */}
          {onRefresh && (
            <button
              type="button"
              onClick={() => onRefresh()}
              disabled={isRefreshing}
              className="px-3 h-8 sm:h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
              title="Sincronizar turnos en tiempo real"
            >
              <span
                className={`material-symbols-outlined text-[16px] text-[#f3be65] ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              >
                sync
              </span>
              <span className="hidden sm:inline">
                {isRefreshing ? "Sincronizando..." : "Sincronizar"}
              </span>
            </button>
          )}

          {/* Print Day Manifest */}
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 h-8 sm:h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] active:scale-95 border border-[#4f4537]/30 text-xs font-semibold text-[#e5e1e4] flex items-center gap-1.5 transition-all cursor-pointer"
            title="Imprimir hoja de ruta del día"
          >
            <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
              print
            </span>
            <span className="hidden sm:inline">Imprimir</span>
          </button>

          {/* Native Date Picker */}
          <label className="flex-1 sm:flex-initial flex items-center justify-between sm:justify-start gap-2 px-3 py-1.5 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#d3c4b2] cursor-pointer hover:border-[#f3be65]/50 transition-all">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[17px] text-[#f3be65]">
                event
              </span>
              <span>Ir a fecha:</span>
            </div>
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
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
              type="button"
              onClick={() => onFiltersChange({ ...filters, searchTerm: "" })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9c8f7e] hover:text-[#e5e1e4] cursor-pointer"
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
                {b.name} ({b.chairName || b.role?.split("&")[0].trim() || "Silla"})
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
            <option value="confirmed">⏳ En Espera (Confirmadas)</option>
            <option value="in_progress">✂️ En Silla (En Atención)</option>
            <option value="completed">✅ Atendidas / Cobradas</option>
            <option value="cancelled">❌ Canceladas / Bloqueos</option>
          </select>
        </div>

        {/* Origin Channel Filter */}
        <div>
          <select
            value={filters.origin || "all"}
            onChange={(e) =>
              onFiltersChange({ ...filters, origin: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all cursor-pointer"
          >
            <option value="all">Todos los canales</option>
            <option value="walkin">⚡ Presencial (Walk-in)</option>
            <option value="web">🌐 Cita Web</option>
            <option value="phone">📞 Llamada Telefónica</option>
          </select>
        </div>

        {/* Active Filters Clear Button */}
        <div className="flex items-center">
          {isFilterActive ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="w-full py-2 px-3 rounded-xl bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/30 text-xs text-[#f87171] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
              <span>Limpiar Filtros</span>
            </button>
          ) : (
            <div className="text-[11px] text-[#9c8f7e] flex items-center gap-1.5 px-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
              <span className="truncate">Todos los registros activos</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
