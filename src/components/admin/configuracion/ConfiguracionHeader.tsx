"use client";

import React from "react";
import { ConfiguracionTab } from "./configuracionTypes";
import { StaffRoleSwitcher } from "@/components/admin/equipo/StaffRoleSwitcher";
import { Barber } from "@/types/models";

interface ConfiguracionHeaderProps {
  activeTab: ConfiguracionTab;
  onTabChange: (tab: ConfiguracionTab) => void;
  salonName: string;
  barbers: Barber[];
  onSaveAll: () => void;
  isSaving?: boolean;
}

export const ConfiguracionHeader: React.FC<ConfiguracionHeaderProps> = ({
  activeTab,
  onTabChange,
  salonName,
  barbers,
  onSaveAll,
  isSaving = false,
}) => {
  const TABS: Array<{ id: ConfiguracionTab; label: string; icon: string }> = [
    { id: "horarios", label: "Horarios Semanales", icon: "schedule" },
    { id: "sede", label: "Sede & Ubicación", icon: "pin_drop" },
    { id: "salon", label: "Estudio & Sillones", icon: "chair" },
    { id: "servicios", label: "Servicios & Precios", icon: "content_cut" },
  ];

  const formattedBarbers = barbers.map((b) => ({
    id: b.id,
    name: b.name,
  }));

  return (
    <div className="flex flex-col gap-5 pb-5 border-b border-[#4f4537]/20">
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b1b1d] border border-[#4f4537]/30 text-xs text-[#e5e1e4]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f3be65] opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#f3be65]" />
            </span>
            <span className="font-medium text-[#d3c4b2]">Sede Activa:</span>
            <span className="text-[#f3be65] font-semibold">{salonName || "Galanor Studio"}</span>
          </div>

          <span className="text-[11px] text-[#9c8f7e] hidden md:inline">
            • Horario Local: GMT-4 (Santa Cruz, BO)
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* RBAC Auditor Switcher */}
          <StaffRoleSwitcher
            availableBarbers={formattedBarbers.length > 0 ? formattedBarbers : undefined}
          />

          {/* Quick Save CTA in Header */}
          <button
            type="button"
            onClick={onSaveAll}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs sm:text-sm font-bold shadow-[0_0_16px_rgba(212,162,76,0.25)] transition-all cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[17px]">
              {isSaving ? "sync" : "save"}
            </span>
            <span>{isSaving ? "Guardando..." : "Guardar Cambios"}</span>
          </button>
        </div>
      </div>

      {/* Main Title & Subtitle */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] tracking-tight">
          Configuración Operativa del Salón
        </h1>
        <p className="text-xs sm:text-sm text-[#9c8f7e] max-w-2xl mt-0.5">
          Gestión centralizada de jornadas de atención, sillones de trabajo, localización física y políticas del atelier.
        </p>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#4f4537]/20 scrollbar-none">
        <div className="flex items-center gap-1.5 p-1 bg-[#1b1b1d] rounded-2xl border border-[#4f4537]/30 min-w-max">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#d4a24c] text-[#432c00] shadow-md shadow-[#d4a24c]/20"
                    : "text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21]"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
