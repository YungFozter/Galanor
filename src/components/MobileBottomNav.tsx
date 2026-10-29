"use client";

import React from "react";
import { Home, Scissors, Calendar, Users, LayoutDashboard } from "lucide-react";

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
    <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#0a0c12]/95 backdrop-blur-lg border-t border-white/[0.08] px-3 py-2 pb-5">
      <div className="flex items-center justify-around">
        {/* Inicio */}
        <button
          onClick={() => {
            setActiveTab("client");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
            activeTab === "client" ? "text-[#f4d171]" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Inicio</span>
        </button>

        {/* Servicios */}
        <button
          onClick={() => {
            setActiveTab("client");
            document.getElementById("servicios")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex flex-col items-center gap-1 text-[10px] font-medium text-neutral-400 hover:text-white transition-colors"
        >
          <Scissors className="w-4 h-4" />
          <span>Servicios</span>
        </button>

        {/* Big Central Booking Button */}
        <button
          onClick={onOpenBooking}
          className="flex flex-col items-center -mt-5 group"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#d4af37] via-[#f59e0b] to-[#b48332] flex items-center justify-center text-[#090a0f] shadow-lg shadow-[#d4af37]/35 group-active:scale-95 transition-all">
            <Calendar className="w-5 h-5 font-bold" />
          </div>
          <span className="text-[10px] font-bold text-[#f4d171] mt-1">Reservar</span>
        </button>

        {/* Barberos */}
        <button
          onClick={() => {
            setActiveTab("client");
            document.getElementById("barberos")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex flex-col items-center gap-1 text-[10px] font-medium text-neutral-400 hover:text-white transition-colors"
        >
          <Users className="w-4 h-4" />
          <span>Barberos</span>
        </button>

        {/* Admin Dashboard */}
        <button
          onClick={() => setActiveTab(activeTab === "admin" ? "client" : "admin")}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
            activeTab === "admin" ? "text-[#f4d171]" : "text-neutral-400 hover:text-white"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>{activeTab === "admin" ? "Tienda" : "Gestión"}</span>
        </button>
      </div>
    </div>
  );
}

