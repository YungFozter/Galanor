"use client";

import React from "react";
import { ReportSummaryMetrics } from "./reportesTypes";
import { formatPrice } from "@/lib/utils";

interface ReportesKpisProps {
  metrics: ReportSummaryMetrics;
  isBarberRole?: boolean;
}

export const ReportesKpis: React.FC<ReportesKpisProps> = ({
  metrics,
  isBarberRole = false,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* KPI 1: Ingresos Totales */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-sm hover:border-[#f3be65]/40 transition-all group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#f3be65]/5 blur-2xl group-hover:bg-[#f3be65]/10 transition-all pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            {isBarberRole ? "Mis Ingresos Generados" : "Ingresos Totales"}
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#f3be65]">
            <span className="material-symbols-outlined text-[18px]">payments</span>
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-display text-2xl sm:text-3xl font-bold text-[#e5e1e4] tracking-tight">
            {formatPrice(metrics.totalRevenue)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30">
            <span className="material-symbols-outlined text-[13px]">trending_up</span>
            <span>+{metrics.revenueDeltaPercentage}%</span>
          </span>
          <span className="text-[11px] text-[#9c8f7e]">vs período anterior</span>
        </div>
      </div>

      {/* KPI 2: Ticket Promedio */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-sm hover:border-[#f3be65]/40 transition-all group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#f3be65]/5 blur-2xl group-hover:bg-[#f3be65]/10 transition-all pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            Ticket Promedio
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#f3be65]">
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-display text-2xl sm:text-3xl font-bold text-[#f3be65] tracking-tight">
            {formatPrice(metrics.averageTicket)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30">
            <span className="material-symbols-outlined text-[13px]">north_east</span>
            <span>+{metrics.averageTicketDelta}%</span>
          </span>
          <span className="text-[11px] text-[#9c8f7e]">por servicio atendido</span>
        </div>
      </div>

      {/* KPI 3: Citas y Eficacia Operativa */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-sm hover:border-[#f3be65]/40 transition-all group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#60a5fa]/5 blur-2xl group-hover:bg-[#60a5fa]/10 transition-all pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            Citas & Ocupación
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#60a5fa]">
            <span className="material-symbols-outlined text-[18px]">event_seat</span>
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-display text-2xl sm:text-3xl font-bold text-[#e5e1e4] tracking-tight">
            {metrics.completedAppointments}
          </span>
          <span className="text-xs text-[#9c8f7e]">/ {metrics.totalAppointments} totales</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#60a5fa]/15 text-[#60a5fa] border border-[#60a5fa]/30">
            <span>{metrics.occupancyRate}%</span>
          </span>
          <span className="text-[11px] text-[#9c8f7e]">ocupación de sillones</span>
        </div>
      </div>

      {/* KPI 4: Retención de Clientes */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-sm hover:border-[#f3be65]/40 transition-all group">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#ffb77b]/5 blur-2xl group-hover:bg-[#ffb77b]/10 transition-all pointer-events-none" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
            Retención & Lealtad
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-center text-[#ffb77b]">
            <span className="material-symbols-outlined text-[18px]">stars</span>
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-display text-2xl sm:text-3xl font-bold text-[#e5e1e4] tracking-tight">
            {metrics.retentionRate}%
          </span>
          <span className="text-xs text-[#ffb77b] font-medium font-mono">
            ({metrics.repeatClientsCount} recurrentes)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] text-[#22c55e] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
            <span>+{metrics.newClientsCount} clientes nuevos</span>
          </span>
        </div>
      </div>
    </div>
  );
};
