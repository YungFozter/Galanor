"use client";

import React, { useState, useRef, useEffect } from "react";
import { ReportDateRange, ReportViewTab } from "./reportesTypes";
import { Barber } from "@/types/models";
import { StaffRoleSwitcher } from "@/components/admin/equipo/StaffRoleSwitcher";

interface ReportesHeaderProps {
  currentRange: ReportDateRange;
  onRangeChange: (range: ReportDateRange) => void;
  activeTab: ReportViewTab;
  onTabChange: (tab: ReportViewTab) => void;
  onOpenExportModal: () => void;
  barbers: Barber[];
}

export const ReportesHeader: React.FC<ReportesHeaderProps> = ({
  currentRange,
  onRangeChange,
  activeTab,
  onTabChange,
  onOpenExportModal,
  barbers,
}) => {
  const [isRangeDropdownOpen, setIsRangeDropdownOpen] = useState(false);
  const rangeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (rangeRef.current && !rangeRef.current.contains(e.target as Node)) {
        setIsRangeDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const RANGE_LABELS: Record<ReportDateRange, string> = {
    today: "Hoy (Tiempo Real)",
    "7d": "Últimos 7 días",
    "30d": "Últimos 30 días",
    month: "Este Mes en Curso",
    last_month: "Mes Anterior",
    all: "Historial Completo",
  };

  const formattedBarbers = barbers.map((b) => ({
    id: b.id,
    name: b.name,
  }));

  return (
    <div className="flex flex-col gap-5 pb-5 border-b border-[#4f4537]/20">
      {/* Title & Top Badges */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] shadow-[0_0_8px_rgba(243,190,101,0.8)] animate-pulse" />
            <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
              Analytics & Inteligencia Financiera • Central Parlor
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] tracking-tight">
            Reportes de Rendimiento y Finanzas
          </h1>
          <p className="text-xs sm:text-sm text-[#9c8f7e] max-w-2xl mt-0.5">
            Análisis exhaustivo de facturación, retención de clientes y desempeño comercial del equipo.
          </p>
        </div>

        {/* Top Right: RBAC Switcher */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <StaffRoleSwitcher
            availableBarbers={formattedBarbers.length > 0 ? formattedBarbers : undefined}
          />
        </div>
      </div>

      {/* Action Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Selector Dropdown */}
          <div className="relative" ref={rangeRef}>
            <button
              type="button"
              onClick={() => setIsRangeDropdownOpen(!isRangeDropdownOpen)}
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#1b1b1d] text-[#e5e1e4] hover:bg-[#201f21] border border-[#4f4537]/30 transition-all shadow-sm text-xs sm:text-sm font-medium cursor-pointer"
            >
              <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
                calendar_today
              </span>
              <span>{RANGE_LABELS[currentRange]}</span>
              <span className="material-symbols-outlined text-[#9c8f7e] text-[16px]">
                expand_more
              </span>
            </button>

            {isRangeDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-[#1b1b1d] border border-[#4f4537]/40 rounded-xl shadow-2xl p-1.5 z-40 animate-fade-in flex flex-col gap-1">
                {(Object.keys(RANGE_LABELS) as ReportDateRange[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      onRangeChange(r);
                      setIsRangeDropdownOpen(false);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs text-left font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      currentRange === r
                        ? "bg-[#f3be65]/15 text-[#f3be65] font-semibold"
                        : "text-[#d3c4b2] hover:bg-[#201f21] hover:text-[#e5e1e4]"
                    }`}
                  >
                    <span>{RANGE_LABELS[r]}</span>
                    {currentRange === r && (
                      <span className="material-symbols-outlined text-[15px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* View Tab Switcher Pill: General vs Por Empleado */}
          <div className="flex items-center bg-[#0e0e10] p-1 rounded-xl border border-[#4f4537]/25 shadow-inner">
            <button
              type="button"
              onClick={() => onTabChange("general")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "general"
                  ? "bg-[#201f21] text-[#f3be65] shadow-[0_0_14px_rgba(212,162,76,0.25)] border border-[#4f4537]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">analytics</span>
              <span>General</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange("equipo")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "equipo"
                  ? "bg-[#201f21] text-[#f3be65] shadow-[0_0_14px_rgba(212,162,76,0.25)] border border-[#4f4537]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">badge</span>
              <span>Por Profesional</span>
            </button>
          </div>
        </div>

        {/* Export CTA Button */}
        <button
          type="button"
          onClick={onOpenExportModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(212,162,76,0.3)] transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">ios_share</span>
          <span>Exportar PDF / CSV</span>
        </button>
      </div>
    </div>
  );
};
