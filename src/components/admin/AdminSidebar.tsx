"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  salonName?: string;
  chairsActive?: number;
  chairsTotal?: number;
}

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: "grid_view" },
  { label: "Agenda", href: "/admin/agenda", icon: "calendar_today" },
  { label: "Equipo", href: "/admin/equipo", icon: "badge" },
  { label: "Clientes & Fidelidad", href: "/admin/clientes", icon: "workspace_premium" },
  { label: "Reportes", href: "/admin/reportes", icon: "query_stats" },
  { label: "Configuración", href: "/admin/configuracion", icon: "tune" },
];

export function AdminSidebar({
  isOpen,
  onClose,
  salonName = "Galanor Studio",
  chairsActive = 4,
  chairsTotal = 5,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed left-0 top-0 h-full w-[240px] bg-[#1b1b1d] border-r border-[#4f4537]/30 z-50 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#4f4537]/20">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#201f21] flex items-center justify-center text-[#d4a24c] shadow-[0_0_12px_rgba(212,162,76,0.15)]">
                <span className="material-symbols-outlined text-[20px]">content_cut</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-lg font-semibold tracking-wide text-[#d4a24c]">
                  BarberOS
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#9c8f7e] -mt-1 font-medium">
                  Management
                </span>
              </div>
            </Link>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#9c8f7e] hover:text-[#e5e1e4] md:hidden"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Nav Items */}
          <nav className="flex flex-col gap-1 p-3 mt-2">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? "bg-[#2a2a2c] text-[#f3be65] shadow-[0_0_16px_rgba(212,162,76,0.2)] font-semibold"
                      : "text-[#d3c4b2] hover:bg-[#2a2a2c] hover:text-[#e5e1e4]"
                  }`}
                >
                  <span className="material-symbols-outlined text-[19px]">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Salón Live Widget */}
        <div className="p-3 border-t border-[#4f4537]/20">
          <div className="bg-[#201f21] p-3 rounded-xl border border-[#4f4537]/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f3be65] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#f3be65]"></span>
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-[#e5e1e4] truncate max-w-[110px]">
                  {salonName}
                </span>
                <span className="text-[10px] text-[#9c8f7e]">
                  {chairsActive}/{chairsTotal} Sillas Activas
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[#9c8f7e] text-[18px]">store</span>
          </div>

          <div className="mt-2 text-center">
            <Link
              href="/"
              className="text-[11px] text-[#9c8f7e] hover:text-[#f3be65] transition-colors"
            >
              ← Ir a vista cliente
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

