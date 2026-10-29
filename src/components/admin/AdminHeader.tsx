"use client";

import React from "react";
import Link from "next/link";

interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  adminName?: string;
  salonName?: string;
}

export function AdminHeader({
  onToggleSidebar,
  adminName = "Carlos M.",
  salonName = "Galanor Studio",
}: AdminHeaderProps) {
  return (
    <header className="fixed top-0 left-0 md:left-[240px] right-0 h-16 bg-[#131315]/85 backdrop-blur-xl border-b border-[#4f4537]/30 z-40 flex items-center justify-between px-4 sm:px-8">
      {/* Left: Mobile trigger & Greeting */}
      <div className="flex items-center gap-3 sm:gap-6">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg bg-[#1b1b1d] border border-[#4f4537]/30 text-[#d3c4b2] hover:text-[#e5e1e4] md:hidden"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>

        <div>
          <div className="text-sm sm:text-base font-semibold text-[#e5e1e4] flex items-center gap-1.5">
            <span>Hola, {adminName}</span>
            <span className="text-sm">👋</span>
          </div>
          <p className="text-[11px] text-[#9c8f7e] hidden sm:block">
            {salonName} • Turno Activo
          </p>
        </div>

        {/* Date pill */}
        <div className="hidden lg:flex items-center gap-2 bg-[#1b1b1d] px-3 py-1.5 rounded-lg border border-[#4f4537]/30 text-xs text-[#e5e1e4]">
          <span className="material-symbols-outlined text-[#9c8f7e] text-[16px]">
            date_range
          </span>
          <span>Jornada de Hoy</span>
        </div>
      </div>

      {/* Right: Actions & User pill */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Quick New Booking button */}
        <Link
          href="/admin/agenda?nueva=1"
          className="hidden sm:flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs font-semibold shadow-md shadow-[#d4a24c]/20 transition-all"
        >
          <span className="material-symbols-outlined text-[17px]">add</span>
          <span>Nueva Cita</span>
        </Link>

        {/* Notifications */}
        <div className="relative">
          <button
            aria-label="Notificaciones"
            className="w-9 h-9 rounded-lg bg-[#1b1b1d] border border-[#4f4537]/30 flex items-center justify-center text-[#d3c4b2] hover:text-[#e5e1e4] hover:bg-[#201f21] transition-all"
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
          </button>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#f3be65] shadow-[0_0_8px_rgba(243,190,101,0.6)]"></span>
        </div>

        <div className="h-6 w-[1px] bg-[#4f4537]/30 hidden sm:block"></div>

        {/* User Profile */}
        <div className="flex items-center gap-2 sm:pl-1">
          <div className="w-8 h-8 rounded-full bg-[#f3be65] flex items-center justify-center text-[#432c00] font-bold text-xs">
            <span className="material-symbols-outlined text-[18px]">person</span>
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-[#e5e1e4] leading-tight">
              {adminName}
            </span>
            <span className="text-[10px] text-[#f3be65] flex items-center gap-1 leading-tight font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65]"></span>
              Owner
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

