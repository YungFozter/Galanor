"use client";

import React from "react";

interface ClientHeaderProps {
  onOpenCreateModal: () => void;
  onExportCSV: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  totalClientsCount: number;
  roleSwitcherNode?: React.ReactNode;
}

export const ClientHeader: React.FC<ClientHeaderProps> = ({
  onOpenCreateModal,
  onExportCSV,
  onRefresh,
  isRefreshing = false,
  totalClientsCount,
  roleSwitcherNode,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#4f4537]/25">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold">
            CRM & Fidelización
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#4f4537]" />
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f3be65]/10 text-[#f3be65] border border-[#f3be65]/30 uppercase tracking-wider">
            Premium VIP Club
          </span>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#e5e1e4] tracking-tight">
          Gestión de Clientes & Fidelidad
        </h1>
        <p className="text-xs sm:text-sm text-[#d3c4b2] max-w-2xl mt-1">
          Base de datos de miembros, fichas técnicas de visagismo capilar, seguimiento de visitas y programa de recompensas de alto valor.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center shrink-0">
        {/* Role Switcher Pill for Live Audit */}
        {roleSwitcherNode}

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Sincronizar base de clientes"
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

        <button
          type="button"
          onClick={onExportCSV}
          title="Exportar base completa a CSV"
          className="h-11 px-4 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs sm:text-sm font-semibold text-[#e5e1e4] hover:text-[#f3be65] border border-[#4f4537]/30 flex items-center gap-2 transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px] text-[#9c8f7e]">
            file_download
          </span>
          <span className="hidden sm:inline">Exportar Base (CSV)</span>
          <span className="sm:hidden">CSV</span>
        </button>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] font-semibold text-xs sm:text-sm shadow-lg shadow-[#d4a24c]/20 hover:brightness-105 active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          <span>+ Nuevo Cliente</span>
        </button>
      </div>
    </div>
  );
};
