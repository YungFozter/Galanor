"use client";

import React from "react";
import { TeamKpisData } from "@/types/barberTeam";

interface BarberTeamKpisProps {
  kpis: TeamKpisData;
}

export const BarberTeamKpis: React.FC<BarberTeamKpisProps> = ({ kpis }) => {
  const chairCapacityPct = Math.min(
    100,
    Math.round((kpis.activeOnShift / (kpis.totalChairs || 1)) * 100)
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* KPI 1: Total Plantilla */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#f3be65]/30 transition-all flex items-center justify-between shadow-sm">
        <div className="flex flex-col">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#9c8f7e] font-medium">
            Total Plantilla
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#e5e1e4]">
              {kpis.totalStaff}
            </span>
            <span className="text-xs text-[#d3c4b2]">Profesionales</span>
          </div>
          <span className="text-xs text-[#f3be65] flex items-center gap-1 mt-1 font-medium">
            <span className="material-symbols-outlined text-[15px]">verified</span>
            <span>100% Verificados</span>
          </span>
        </div>
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#d4a24c] shrink-0 shadow-inner">
          <span className="material-symbols-outlined text-[20px] sm:text-[24px]">badge</span>
        </div>
      </div>

      {/* KPI 2: En Turno Hoy */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#22c55e]/30 transition-all flex items-center justify-between shadow-sm">
        <div className="flex flex-col">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#9c8f7e] font-medium">
            En Turno Hoy
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#e5e1e4]">
              {kpis.activeOnShift}
            </span>
            <span className="text-xs text-[#9c8f7e]">/ {kpis.totalChairs} Sillas</span>
          </div>
          <span className="text-xs text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span>{chairCapacityPct}% Capacidad</span>
          </span>
        </div>
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#d4a24c] shrink-0 shadow-inner">
          <span className="material-symbols-outlined text-[20px] sm:text-[24px]">
            airline_seat_recline_extra
          </span>
        </div>
      </div>

      {/* KPI 3: Rating Promedio */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#f3be65]/30 transition-all flex items-center justify-between shadow-sm">
        <div className="flex flex-col">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#9c8f7e] font-medium">
            Rating Promedio
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#f3be65]">
              {kpis.averageRating.toFixed(2)}
            </span>
            <div className="flex items-center text-[#f3be65] text-xs">
              <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                star
              </span>
            </div>
          </div>
          <span className="text-xs text-[#9c8f7e] mt-1 truncate">
            {kpis.totalReviews} reseñas clientes
          </span>
        </div>
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#d4a24c] shrink-0 shadow-inner">
          <span
            className="material-symbols-outlined text-[20px] sm:text-[24px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            hotel_class
          </span>
        </div>
      </div>

      {/* KPI 4: Ocupación Media */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#f3be65]/30 transition-all flex items-center justify-between shadow-sm">
        <div className="flex flex-col w-full pr-2">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#9c8f7e] font-medium">
            Ocupación Media
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#e5e1e4]">
              {kpis.averageOccupancyPct}%
            </span>
            <span className="text-xs text-[#ffdcc2] font-medium">Jornada Activa</span>
          </div>
          {/* Progress bar sparkline */}
          <div className="w-full max-w-[130px] h-2 mt-2 bg-[#131315] rounded-full overflow-hidden border border-[#4f4537]/20">
            <div
              className="h-full bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#ffb77b] rounded-full transition-all duration-500"
              style={{ width: `${kpis.averageOccupancyPct}%` }}
            ></div>
          </div>
        </div>
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#d4a24c] shrink-0 shadow-inner">
          <span className="material-symbols-outlined text-[20px] sm:text-[24px]">trending_up</span>
        </div>
      </div>
    </div>
  );
};

