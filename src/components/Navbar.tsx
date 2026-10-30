"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Scissors, Calendar, LayoutDashboard, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenBooking?: () => void;
  activeTab?: "client" | "admin";
  setActiveTab?: (tab: "client" | "admin") => void;
  showBackToHome?: boolean;
  variant?: "marketing" | "booking";
}

export function Navbar({
  onOpenBooking,
  activeTab = "client",
  setActiveTab,
  showBackToHome = false,
  variant = "marketing",
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    if (setActiveTab) {
      setActiveTab("client");
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = `/#${sectionId}`;
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#090a0f]/80 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => setActiveTab && setActiveTab("client")}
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
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => handleNavClick("servicios")}
            className="text-sm font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
          >
            Servicios
          </button>
          <button
            onClick={() => handleNavClick("barberos")}
            className="text-sm font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
          >
            Barberos
          </button>
          <button
            onClick={() => handleNavClick("experiencia")}
            className="text-sm font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
          >
            Experiencia
          </button>

          {/* Links to Admin / Login */}
          <div className="h-5 w-px bg-white/10" />

          <Link
            href="/login"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10 text-neutral-300 hover:text-[#f4d171] hover:border-[#d4af37]/40 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">login</span>
            <span>Ingresar</span>
          </Link>

          <Link
            href="/admin"
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f4d171] hover:bg-[#d4af37]/25 transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Panel BarberOS</span>
          </Link>
        </nav>

        {/* Action Button */}
        <div className="hidden sm:flex items-center gap-4">
          {variant === "booking" ? (
            <a
              href="https://wa.me/59172125280"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1b1b1d] hover:bg-[#252528] border border-[#4f4537]/40 text-xs font-semibold text-[#f3be65] transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">support_agent</span>
              <span>Soporte Galanor</span>
            </a>
          ) : showBackToHome ? (
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-neutral-200 hover:text-white transition-all"
            >
              <span className="material-symbols-outlined text-[17px]">arrow_back</span>
              <span>Volver a la Plataforma</span>
            </Link>
          ) : (
            <button
              onClick={onOpenBooking}
              className="relative group overflow-hidden rounded-xl p-[1px] font-medium text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 cursor-pointer"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-[#d4af37] via-[#f59e0b] to-[#b48332] opacity-80 group-hover:opacity-100 transition-opacity"></span>
              <span className="relative flex items-center gap-2 px-5 py-2.5 rounded-[11px] bg-[#11141c] text-neutral-100 group-hover:bg-[#11141c]/80 transition-colors">
                <Calendar className="w-4 h-4 text-[#f4d171]" />
                <span className="tracking-wide">Reservar Cita</span>
              </span>
            </button>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/admin"
            className="p-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white"
            title="Panel de Gestión"
          >
            <LayoutDashboard className="w-5 h-5 text-[#f4d171]" />
          </Link>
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
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleNavClick("servicios");
            }}
            className="block w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
          >
            Nuestros Servicios
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleNavClick("barberos");
            }}
            className="block w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
          >
            Maestros Barberos
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleNavClick("experiencia");
            }}
            className="block w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
          >
            La Experiencia Galanor
          </button>

          <div className="pt-2 border-t border-white/10 flex gap-2">
            <Link
              href="/login"
              className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-white"
            >
              Iniciar Sesión
            </Link>
            <Link
              href="/admin"
              className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#f4d171]"
            >
              Panel BarberOS
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-xl bg-white/[0.06] text-center text-xs font-medium text-neutral-300 flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[17px]">arrow_back</span>
              <span>Volver a la Plataforma Principal</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
