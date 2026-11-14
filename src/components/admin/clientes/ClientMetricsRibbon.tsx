"use client";

import React from "react";
import { ClientKpisData } from "@/types/clientLoyalty";

interface ClientMetricsRibbonProps {
  kpis: ClientKpisData;
}

export const ClientMetricsRibbon: React.FC<ClientMetricsRibbonProps> = ({ kpis }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* KPI 1: Clientes Activos */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            Clientes Activos
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#f3be65]">
            <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
          </div>
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-[#e5e1e4]">
              {kpis.totalClients.toLocaleString("es-BO")}
            </span>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center">
              <span className="material-symbols-outlined text-[14px]">trending_up</span> +12% mes
            </span>
          </div>
          <span className="text-[11px] text-[#9c8f7e] mt-1 block">
            {kpis.verifiedPhonePct}% con teléfono y WhatsApp verificado
          </span>
        </div>
      </div>

      {/* KPI 2: Visitas del Mes */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            Visitas del Mes
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#ffb77b]">
            <span className="material-symbols-outlined text-[18px]">event_available</span>
          </div>
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-[#e5e1e4]">
              {kpis.activeThisMonth}
            </span>
            <span className="text-[11px] text-[#ffb77b] font-semibold flex items-center">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span> +5.8%
            </span>
          </div>
          <span className="text-[11px] text-[#9c8f7e] mt-1 block">
            Promedio: 1.4 servicios por visita
          </span>
        </div>
      </div>

      {/* KPI 3: Puntos en Circulación */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#f3be65]/40 shadow-md relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-[#f3be65] font-semibold">
            Puntos en Circulación
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#f3be65]/40 flex items-center justify-center text-[#f3be65]">
            <span className="material-symbols-outlined text-[18px]">monetization_on</span>
          </div>
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-[#f3be65]">
              {kpis.pointsInCirculation.toLocaleString("es-BO")}
            </span>
            <span className="text-xs text-[#9c8f7e] font-mono font-normal">pts</span>
          </div>
          <span className="text-[11px] text-[#d3c4b2] mt-1 block">
            Equivale a beneficios y cortes de cortesía
          </span>
        </div>
      </div>

      {/* KPI 4: Retención Promedio */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            Retención Promedio
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-emerald-400">
            <span className="material-symbols-outlined text-[18px]">military_tech</span>
          </div>
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-[#e5e1e4]">
              {kpis.retentionRatePct}%
            </span>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">verified</span> Óptimo
            </span>
          </div>
          <span className="text-[11px] text-[#9c8f7e] mt-1 block">
            Retorno promedio cada {kpis.avgReturnDays} días
          </span>
        </div>
      </div>
    </div>
  );
};
