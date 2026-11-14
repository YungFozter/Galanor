"use client";

import React from "react";
import { TeamFilterState, BarberWorkStatus } from "@/types/barberTeam";

interface BarberTeamHeaderProps {
  filters: TeamFilterState;
  onFilterChange: (newFilters: TeamFilterState) => void;
  onOpenAddModal: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  specialtiesList?: string[];
  activeOnShift?: number;
  totalChairs?: number;
  canAddBarber?: boolean;
  roleSwitcherNode?: React.ReactNode;
}

export const BarberTeamHeader: React.FC<BarberTeamHeaderProps> = ({
  filters,
  onFilterChange,
  onOpenAddModal,
  onRefresh,
  isRefreshing = false,
  specialtiesList = [
    "Fade de Precisión",
    "Estilismo Clásico",
    "Navaja Tradicional",
    "Ritual de Toallas Calientes",
    "Diseño de Barbas",
    "Cortes Contemporáneos",
    "Colorimetría & Matices",
    "Ritual Spa & Ozono",
  ],
  activeOnShift = 4,
  totalChairs = 5,
  canAddBarber = true,
  roleSwitcherNode,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, search: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({
      ...filters,
      status: e.target.value as "all" | BarberWorkStatus,
    });
  };

  const handleSpecialtyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, specialty: e.target.value });
  };

  const handleClearFilters = () => {
    onFilterChange({
      search: "",
      status: "all",
      specialty: "all",
      chair: "all",
    });
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    (filters.specialty !== "all" && filters.specialty !== "");

  const capacityPct = Math.min(
    100,
    Math.round(((activeOnShift || 0) / (totalChairs || 1)) * 100)
  );

  return (
    <div className="relative w-full space-y-4">
      {/* Top Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold">
              Recursos Humanos & Supervisión
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#4f4537]"></span>
            <span className="text-xs text-[#9c8f7e] flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-[#f3be65]">store</span>
              Sede Central Galanor
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#e5e1e4] tracking-tight">
            Gestión del Equipo
          </h1>
          <p className="text-xs sm:text-sm text-[#d3c4b2] max-w-2xl mt-1">
            Supervisión integral de barberos activos, asignación de sillas, comisiones, ritmos de ocupación y comunicación directa supervisada por el Jefe.
          </p>
        </div>

        {/* Action Buttons & Role Switcher */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center shrink-0">
          {/* Role Switcher Pill for Live Audit */}
          {roleSwitcherNode}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Sincronizar estado del equipo"
            className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#e5e1e4] hover:text-[#f3be65] transition-all disabled:opacity-50"
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                isRefreshing ? "animate-spin text-[#f3be65]" : ""
              }`}
            >
              sync
            </span>
          </button>

          {canAddBarber && (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] font-semibold text-xs sm:text-sm shadow-lg shadow-[#d4a24c]/20 hover:shadow-[#d4a24c]/40 hover:brightness-105 active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">person_add</span>
              <span>Agregar Barbero</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar with EN TURNO HOY */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 shadow-md">
        {/* Left Side: Search Input + EN TURNO HOY Indicator */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <span className="material-symbols-outlined text-[#9c8f7e] absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Buscar por nombre, especialidad o técnica..."
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] placeholder:text-[#9c8f7e] focus:outline-none focus:border-[#f3be65] transition-all"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, search: "" })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9c8f7e] hover:text-[#e5e1e4] p-1"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          {/* EN TURNO HOY Compact Indicator (Junto a la barra de búsqueda) */}
          <div className="shrink-0 flex items-center gap-2.5 h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 shadow-inner">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold whitespace-nowrap">
                En Turno:
              </span>
              <span className="font-serif font-semibold text-[#e5e1e4] text-sm">
                {activeOnShift}
              </span>
              <span className="text-[#9c8f7e] text-[11px]">/ {totalChairs} Sillas</span>
              <span className="text-[10px] text-emerald-400 font-semibold px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 whitespace-nowrap">
                {capacityPct}% Capacidad
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Dropdown Selectors */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Status Filter */}
          <div className="relative min-w-[145px] flex-1 sm:flex-initial">
            <select
              value={filters.status}
              onChange={handleStatusChange}
              className="w-full h-10 appearance-none pl-3 pr-8 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
            >
              <option value="all">Todos los estados</option>
              <option value="available">🟢 Disponible</option>
              <option value="busy">🟡 En Servicio</option>
              <option value="away">⏸️ En Pausa</option>
              <option value="off_duty">⚪ Fuera de Turno</option>
            </select>
            <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]">
              expand_more
            </span>
          </div>

          {/* Specialty Filter */}
          <div className="relative min-w-[165px] flex-1 sm:flex-initial">
            <select
              value={filters.specialty}
              onChange={handleSpecialtyChange}
              className="w-full h-10 appearance-none pl-3 pr-8 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
            >
              <option value="all">Todas las especialidades</option>
              {specialtiesList.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]">
              expand_more
            </span>
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="h-10 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-xs text-[#f3be65] hover:text-[#ffdcc2] transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
