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
    <nav
      aria-label="Navegación móvil"
      className="fixed -bottom-1 inset-x-0 z-40 md:hidden bg-[#1b1b1d] border-t border-[#4f4537]/30 px-2 pt-2.5 pb-[max(1.25rem,calc(0.6rem+env(safe-area-inset-bottom,0px)))] select-none shadow-[0_-4px_24px_rgba(0,0,0,0.6)] before:content-[''] before:absolute before:top-full before:inset-x-0 before:h-12 before:bg-[#1b1b1d]"
    >
      <div className="flex items-center justify-around">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors touch-manipulation ${
                isActive ? "text-[#f3be65]" : "text-[#d3c4b2] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

