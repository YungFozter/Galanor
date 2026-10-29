"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminMobileNav() {
  const pathname = usePathname();

  const links = [
    { label: "Dashboard", href: "/admin", icon: "grid_view" },
    { label: "Agenda", href: "/admin/agenda", icon: "calendar_today" },
    { label: "Equipo", href: "/admin/equipo", icon: "badge" },
    { label: "Clientes", href: "/admin/clientes", icon: "workspace_premium" },
    { label: "Ajustes", href: "/admin/configuracion", icon: "tune" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#1b1b1d]/95 backdrop-blur-lg border-t border-[#4f4537]/30 px-2 py-2 pb-5">
      <div className="flex items-center justify-around">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                isActive ? "text-[#f3be65]" : "text-[#d3c4b2] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

