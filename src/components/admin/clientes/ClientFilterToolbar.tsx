"use client";

import React from "react";
import { ClientFilterState } from "@/types/clientLoyalty";

interface ClientFilterToolbarProps {
  filters: ClientFilterState;
  onFilterChange: (filters: ClientFilterState) => void;
  barbersList: { id: string; name: string }[];
  counts: {
    all: number;
    frequent: number;
    gold: number;
    inactive: number;
    withPoints: number;
  };
}

export const ClientFilterToolbar: React.FC<ClientFilterToolbarProps> = ({
  filters,
  onFilterChange,
  barbersList,
  counts,
}) => {
  return (
    <div className="p-3 sm:p-4 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md space-y-3">
      {/* Search and Selectors Row */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[240px]">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c8f7e] text-[18px]">
            search
          </span>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            placeholder="Buscar por nombre, teléfono, email, estilo preferido..."
            className="w-full h-11 pl-10 pr-12 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] placeholder:text-[#9c8f7e] focus:outline-none focus:border-[#f3be65] transition-all"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9c8f7e] hover:text-[#e5e1e4]"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          ) : (
            <span className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#201f21] border border-[#4f4537]/30 text-[10px] text-[#9c8f7e] font-mono">
              ⌘K
            </span>
          )}
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Barber Filter */}
          <div className="relative min-w-[170px] flex-1 sm:flex-initial">
            <select
              value={filters.barber}
              onChange={(e) => onFilterChange({ ...filters, barber: e.target.value })}
              className="w-full h-11 appearance-none pl-3.5 pr-8 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
            >
              <option value="all">Todos los barberos</option>
              {barbersList.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]">
              expand_more
            </span>
          </div>

          {/* Sort Selector */}
          <div className="relative min-w-[190px] flex-1 sm:flex-initial">
            <select
              value={filters.sortBy}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  sortBy: e.target.value as ClientFilterState["sortBy"],
                })
              }
              className="w-full h-11 appearance-none pl-3.5 pr-8 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
            >
              <option value="lastVisit">Ordenar: Última visita</option>
              <option value="points">Ordenar: Más puntos VIP</option>
              <option value="visits">Ordenar: Más visitas (LTV)</option>
              <option value="name">Ordenar: Nombre alfabético</option>
            </select>
            <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]">
              sort
            </span>
          </div>
        </div>
      </div>

      {/* Quick Filter Chips Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-nowrap scrollbar-none pt-1 border-t border-[#4f4537]/20">
        <button
          type="button"
          onClick={() => onFilterChange({ ...filters, status: "all", tier: "all" })}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filters.status === "all" && filters.tier === "all"
              ? "bg-[#f3be65]/20 text-[#f3be65] border border-[#f3be65]/40 shadow-sm"
              : "bg-[#131315] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/30"
          }`}
        >
          <span>Todos</span>
          <span className="text-[10px] opacity-80">({counts.all})</span>
        </button>

        <button
          type="button"
          onClick={() => onFilterChange({ ...filters, status: "frequent", tier: "all" })}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filters.status === "frequent"
              ? "bg-[#f3be65]/20 text-[#f3be65] border border-[#f3be65]/40 shadow-sm"
              : "bg-[#131315] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/30"
          }`}
        >
          <span>Frecuentes</span>
          <span className="text-[10px] opacity-80">({counts.frequent})</span>
        </button>

        <button
          type="button"
          onClick={() => onFilterChange({ ...filters, status: "all", tier: "Oro" })}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filters.tier === "Oro"
              ? "bg-[#f3be65]/25 text-[#f3be65] border border-[#f3be65]/50 shadow-sm"
              : "bg-[#131315] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/30"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#f3be65]" />
          <span>VIP Oro</span>
          <span className="text-[10px] opacity-80">({counts.gold})</span>
        </button>

        <button
          type="button"
          onClick={() => onFilterChange({ ...filters, status: "inactive", tier: "all" })}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filters.status === "inactive"
              ? "bg-red-500/20 text-red-400 border border-red-500/40 shadow-sm"
              : "bg-[#131315] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/30"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-red-400" />
          <span>Inactivos (+30d)</span>
          <span className="text-[10px] opacity-80">({counts.inactive})</span>
        </button>

        <button
          type="button"
          onClick={() => onFilterChange({ ...filters, status: "with_points", tier: "all" })}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filters.status === "with_points"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm"
              : "bg-[#131315] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/30"
          }`}
        >
          <span className="material-symbols-outlined text-[14px] text-emerald-400">
            toll
          </span>
          <span>Con Puntos Canjeables (200+)</span>
          <span className="text-[10px] opacity-80">({counts.withPoints})</span>
        </button>
      </div>
    </div>
  );
};
