"use client";

import React from "react";
import { AgendaViewMode, AgendaKpis } from "./agendaTypes";
import { Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { StaffRoleSwitcher } from "@/components/admin/equipo/StaffRoleSwitcher";

interface AgendaHeaderProps {
  viewMode: AgendaViewMode;
  onViewModeChange: (mode: AgendaViewMode) => void;
  onOpenNewModal: () => void;
  kpis: AgendaKpis;
  barbers?: Barber[];
  activeBarberName?: string;
}

export function AgendaHeader({
  viewMode,
  onViewModeChange,
  onOpenNewModal,
  kpis,
  barbers = [],
}: AgendaHeaderProps) {
  const VIEW_TABS: Array<{ id: AgendaViewMode; label: string; fullLabel: string; icon: string }> = [
    { id: "hoy", label: "Hoy", fullLabel: "Hoy (Columnas)", icon: "view_day" },
    { id: "cronograma", label: "Gantt", fullLabel: "Cronograma (Gantt)", icon: "view_timeline" },
    { id: "semana", label: "Semana", fullLabel: "Semana", icon: "calendar_view_week" },
    { id: "mes", label: "Mes", fullLabel: "Mes", icon: "calendar_month" },
    { id: "lista", label: "Lista", fullLabel: "Lista", icon: "format_list_bulleted" },
  ];

  const formattedBarbersForSwitcher = barbers.map((b) => ({
    id: b.id,
    name: b.name,
  }));

  return (
    <div className="space-y-5">
      {/* Top Title, Role Switcher & Primary CTA */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
              Planificación Operativa
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping" />
            <span className="text-[11px] text-[#9c8f7e] hidden sm:inline">
              Control Multicanal en Tiempo Real
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] mt-1 tracking-tight">
            Agenda & Calendario de Citas
          </h1>
          <p className="text-xs text-[#9c8f7e] mt-0.5">
            Mapeo integral de turnos por barbero, disponibilidad de sillas y estados de servicio
          </p>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-auto flex-wrap">
          {/* RBAC Auditor Switcher */}
          <StaffRoleSwitcher
            availableBarbers={
              formattedBarbersForSwitcher.length > 0
                ? formattedBarbersForSwitcher
                : undefined
            }
          />

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onOpenNewModal}
            className="flex items-center gap-2 h-9 sm:h-10 px-4 sm:px-5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-[0.98] text-[#432c00] text-xs sm:text-sm font-semibold transition-all shadow-lg shadow-[#d4a24c]/20 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] sm:text-[20px]">add_circle</span>
            <span>Agendar Turno</span>
          </button>
        </div>
      </div>

      {/* Dynamic 4 KPIs for the current active period */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1: Total Appointments */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#9c8f7e]">
            <span className="text-[11px] font-medium tracking-wide">Citas en Período</span>
            <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
              calendar_month
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#e5e1e4]">
              {kpis.totalCount}
            </span>
            <span className="text-[11px] text-[#9c8f7e]">
              ({kpis.confirmedCount} espera
              {kpis.inProgressCount > 0 ? (
                <span className="text-[#f3be65] font-semibold"> • {kpis.inProgressCount} en silla</span>
              ) : null}
              )
            </span>
          </div>
        </div>

        {/* KPI 2: Projected Revenue */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#9c8f7e]">
            <span className="text-[11px] font-medium tracking-wide">Ingresos Previstos</span>
            <span className="material-symbols-outlined text-[18px] text-[#22c55e]">
              payments
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#f3be65]">
              {formatPrice(kpis.projectedRevenue)}
            </span>
          </div>
        </div>

        {/* KPI 3: Completed vs Cancelled */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#9c8f7e]">
            <span className="text-[11px] font-medium tracking-wide">Atendidas / Eficacia</span>
            <span className="material-symbols-outlined text-[18px] text-[#60a5fa]">
              task_alt
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#60a5fa]">
              {kpis.completedCount}
            </span>
            {kpis.delayedCount > 0 ? (
              <span className="text-[11px] text-[#f87171] font-bold animate-pulse">
                ({kpis.delayedCount} demoradas)
              </span>
            ) : (
              <span className="text-[11px] text-[#ef4444]/90 font-medium">
                ({kpis.cancelledCount} canceladas)
              </span>
            )}
          </div>
        </div>

        {/* KPI 4: Occupancy Rate */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#9c8f7e]">
            <span className="text-[11px] font-medium tracking-wide">Ocupación Estimada</span>
            <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
              analytics
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#e5e1e4]">
              {kpis.occupancyRate}%
            </span>
            <div className="w-16 bg-[#201f21] h-2 rounded-full overflow-hidden border border-[#4f4537]/30">
              <div
                className="h-full bg-gradient-to-r from-[#d4a24c] to-[#f3be65] rounded-full transition-all duration-500"
                style={{ width: `${kpis.occupancyRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* View Mode Selector Tabs */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 border-b border-[#4f4537]/20 scrollbar-none">
        <div className="flex items-center gap-1.5 p-1 bg-[#1b1b1d] rounded-2xl border border-[#4f4537]/30 min-w-max">
          {VIEW_TABS.map((tab) => {
            const isActive = viewMode === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => onViewModeChange(tab.id)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#d4a24c] text-[#432c00] font-semibold shadow-md shadow-[#d4a24c]/20"
                    : "text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21]"
                }`}
              >
                <span className="material-symbols-outlined text-[17px] sm:text-[18px]">{tab.icon}</span>
                <span className="sm:hidden">{tab.label}</span>
                <span className="hidden sm:inline">{tab.fullLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
