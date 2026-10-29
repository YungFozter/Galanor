"use client";

import React, { useState } from "react";
import { Scissors, Calendar, LayoutDashboard, Menu, X, Clock, MapPin } from "lucide-react";

interface NavbarProps {
  onOpenBooking: () => void;
  activeTab: "client" | "admin";
  setActiveTab: (tab: "client" | "admin") => void;
}

export function Navbar({ onOpenBooking, activeTab, setActiveTab }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#090a0f]/80 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab("client")} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d4af37] via-[#b88d22] to-[#78590c] p-[1px] shadow-lg shadow-[#d4af37]/10 group-hover:shadow-[#d4af37]/25 transition-all">
            <div className="w-full h-full bg-[#0d0f15] rounded-[11px] flex items-center justify-center">
              <Scissors className="w-5 h-5 text-[#f4d171] transform -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-wider uppercase font-serif text-white flex items-center gap-1.5">
              GALANOR
              <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] inline-block animate-pulse"></span>
            </span>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#9ca3af] -mt-0.5">
              Barber Studio
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => {
              setActiveTab("client");
              const el = document.getElementById("servicios");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="text-sm font-medium text-neutral-300 hover:text-[#f4d171] transition-colors"
          >
            Servicios
          </button>
          <button
            onClick={() => {
              setActiveTab("client");
              const el = document.getElementById("barberos");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="text-sm font-medium text-neutral-300 hover:text-[#f4d171] transition-colors"
          >
            Barberos
          </button>
          <button
            onClick={() => {
              setActiveTab("client");
              const el = document.getElementById("experiencia");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="text-sm font-medium text-neutral-300 hover:text-[#f4d171] transition-colors"
          >
            Experiencia
          </button>

          {/* Links to Admin / Login */}
          <div className="h-5 w-px bg-white/10" />

          <a
            href="/login"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10 text-neutral-300 hover:text-[#f4d171] hover:border-[#d4af37]/40 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">login</span>
            <span>Ingresar</span>
          </a>

          <a
            href="/admin"
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f4d171] hover:bg-[#d4af37]/25 transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Panel BarberOS</span>
          </a>
        </nav>

        {/* Action Button */}
        <div className="hidden sm:flex items-center gap-4">
          <button
            onClick={onOpenBooking}
            className="relative group overflow-hidden rounded-xl p-[1px] font-medium text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#d4af37] via-[#f59e0b] to-[#b48332] opacity-80 group-hover:opacity-100 transition-opacity"></span>
            <span className="relative flex items-center gap-2 px-5 py-2.5 rounded-[11px] bg-[#11141c] text-neutral-100 group-hover:bg-[#11141c]/80 transition-colors">
              <Calendar className="w-4 h-4 text-[#f4d171]" />
              <span className="tracking-wide">Reservar Cita</span>
            </span>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setActiveTab(activeTab === "client" ? "admin" : "client")}
            className="p-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white"
            title="Panel de Gestión"
          >
            <LayoutDashboard className="w-5 h-5 text-[#f4d171]" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/10 bg-[#0c0e15] px-5 py-4 space-y-3">
          <div className="flex items-center gap-2 text-xs text-neutral-400 pb-2 border-b border-white/5">
            <Clock className="w-3.5 h-3.5 text-[#f4d171]" />
            <span>Lun a Sáb: 09:30 - 20:00</span>
            <span className="mx-1">•</span>
            <MapPin className="w-3.5 h-3.5 text-[#f4d171]" />
            <span>Las Condes</span>
          </div>

          <button
            onClick={() => {
              setActiveTab("client");
              setMobileMenuOpen(false);
              document.getElementById("servicios")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="block w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
          >
            Nuestros Servicios
          </button>
          <button
            onClick={() => {
              setActiveTab("client");
              setMobileMenuOpen(false);
              document.getElementById("barberos")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="block w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
          >
            Maestros Barberos
          </button>
          <button
            onClick={() => {
              setActiveTab("client");
              setMobileMenuOpen(false);
              document.getElementById("experiencia")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="block w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
          >
            La Experiencia Galanor
          </button>

          <div className="pt-2 border-t border-white/10 flex gap-2">
            <a
              href="/login"
              className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-white"
            >
              Iniciar Sesión
            </a>
            <a
              href="/admin"
              className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#f4d171]"
            >
              Panel BarberOS
            </a>
          </div>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenBooking();
            }}
            className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#f59e0b] text-[#090a0f] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4af37]/20"
          >
            <Calendar className="w-4 h-4" />
            Reservar Cita Ahora
          </button>
        </div>
      )}
    </header>
  );
}

