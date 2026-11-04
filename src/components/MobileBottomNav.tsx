"use client";

import React from "react";
import Link from "next/link";
import { Home, Scissors, Calendar, Store, LayoutDashboard } from "lucide-react";

interface MobileBottomNavProps {
  onOpenBooking: () => void;
  activeTab: "client" | "admin";
  setActiveTab: (tab: "client" | "admin") => void;
}

export function MobileBottomNav({
  onOpenBooking,
  activeTab,
  setActiveTab,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed -bottom-1 inset-x-0 z-40 md:hidden bg-[#0a0c12] border-t border-white/[0.08] px-3 pt-2 pb-[max(1.25rem,calc(0.6rem+env(safe-area-inset-bottom,0px)))] select-none shadow-[0_-4px_24px_rgba(0,0,0,0.6)] before:content-[''] before:absolute before:top-full before:inset-x-0 before:h-12 before:bg-[#0a0c12]"
    >
      <div className="flex items-center justify-around">
        {/* Inicio */}
        <button
          onClick={() => {
            setActiveTab("client");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors touch-manipulation ${
            activeTab === "client" ? "text-[#f4d171]" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Inicio</span>
        </button>

        {/* Explorar Barberías */}
        <button
          onClick={() => {
            setActiveTab("client");
            document.getElementById("barberias")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex flex-col items-center gap-1 text-[10px] font-medium text-neutral-400 hover:text-white transition-colors touch-manipulation"
        >
          <Store className="w-4 h-4" />
          <span>Barberías</span>
        </button>

        {/* Big Central Booking Button */}
        <button
          onClick={onOpenBooking}
          className="flex flex-col items-center -mt-5 group touch-manipulation"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#d4af37] via-[#f59e0b] to-[#b48332] flex items-center justify-center text-[#090a0f] shadow-lg shadow-[#d4af37]/35 group-active:scale-95 transition-all">
            <Calendar className="w-5 h-5 font-bold" />
          </div>
          <span className="text-[10px] font-bold text-[#f4d171] mt-1">Reservar</span>
        </button>

        {/* Experiencia Galanor */}
        <button
          onClick={() => {
            setActiveTab("client");
            document.getElementById("experiencia")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex flex-col items-center gap-1 text-[10px] font-medium text-neutral-400 hover:text-white transition-colors touch-manipulation"
        >
          <Scissors className="w-4 h-4" />
          <span>Experiencia</span>
        </button>

        {/* Acceso Barberías */}
        <Link
          href="/login"
          className="flex flex-col items-center gap-1 text-[10px] font-medium text-neutral-400 hover:text-[#f4d171] transition-colors touch-manipulation"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>BarberOS</span>
        </Link>
      </div>
    </nav>
  );
}
