"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Scissors, Calendar, LayoutDashboard, Menu, X } from "lucide-react";
import { BarbershopSelectorModal } from "@/components/BarbershopSelectorModal";
import { CheckAppointmentModal } from "@/components/CheckAppointmentModal";
import { PoliciesModal } from "@/components/PoliciesModal";

interface NavbarProps {
  onOpenBooking?: () => void;
  activeTab?: "client" | "admin";
  setActiveTab?: (tab: "client" | "admin") => void;
  showBackToHome?: boolean;
  variant?: "marketing" | "booking";
  tenantName?: string;
}

export function Navbar({
  onOpenBooking,
  setActiveTab,
  showBackToHome = false,
  variant = "marketing",
  tenantName,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [checkAppointmentOpen, setCheckAppointmentOpen] = useState(false);
  const [policiesOpen, setPoliciesOpen] = useState(false);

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
    <>
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#090a0f]/85 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Left: Brand Logo + Selected Barbershop Name (when in booking mode) */}
          <div className="flex items-center gap-3.5 min-w-0">
            <Link
              href="/"
              onClick={() => setActiveTab && setActiveTab("client")}
              className="flex items-center gap-3 cursor-pointer group shrink-0"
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
                  {variant === "booking" ? "Plataforma" : "Barber Studio"}
                </span>
              </div>
            </Link>

            {variant === "booking" && tenantName && (
              <>
                <div className="h-7 w-px bg-white/10 hidden sm:block shrink-0" />
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1b1b1d]/90 border border-[#4f4537]/40 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-[#f3be65] shrink-0">
                    storefront
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-[#9c8f7e] leading-none">
                      Barbería Seleccionada
                    </span>
                    <span className="text-xs font-semibold text-[#f5f5f5] truncate">
                      {tenantName}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Center Navigation */}
          {variant === "booking" ? (
            <nav className="hidden md:flex items-center gap-6">
              <button
                onClick={() => setDirectoryOpen(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-[#f3be65] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px] text-[#f3be65]/80">
                  store
                </span>
                <span>Directorio de Barberías</span>
              </button>

              <button
                onClick={() => setCheckAppointmentOpen(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-[#f3be65] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px] text-[#f3be65]/80">
                  event_available
                </span>
                <span>Consultar Mi Cita</span>
              </button>

              <button
                onClick={() => setPoliciesOpen(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-[#f3be65] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px] text-[#f3be65]/80">
                  verified_user
                </span>
                <span>Políticas & Pagos</span>
              </button>
            </nav>
          ) : (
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
                <span className="material-symbols-outlined text-[16px]">
                  login
                </span>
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
          )}

          {/* Right Action Area */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {variant === "booking" ? (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] hover:border-[#f3be65]/30 text-[11px] font-medium text-[#9c8f7e] hover:text-[#f3be65] transition-all"
                title="Acceso exclusivo para dueños y barberos"
              >
                <span className="material-symbols-outlined text-[15px]">
                  badge
                </span>
                <span>Acceso Profesionales</span>
              </Link>
            ) : showBackToHome ? (
              <Link
                href="/"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-neutral-200 hover:text-white transition-all"
              >
                <span className="material-symbols-outlined text-[17px]">
                  arrow_back
                </span>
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
            {variant !== "booking" && (
              <Link
                href="/admin"
                className="p-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white"
                title="Panel de Gestión"
              >
                <LayoutDashboard className="w-5 h-5 text-[#f4d171]" />
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-white/10 bg-[#0c0e15] px-5 py-4 space-y-3">
            {variant === "booking" ? (
              <>
                {tenantName && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/40 mb-2">
                    <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
                      storefront
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {tenantName}
                    </span>
                  </div>
                )}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setDirectoryOpen(true);
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f3be65]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                    store
                  </span>
                  <span>Directorio de Barberías</span>
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setCheckAppointmentOpen(true);
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f3be65]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                    event_available
                  </span>
                  <span>Consultar Mi Cita</span>
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPoliciesOpen(true);
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f3be65]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                    verified_user
                  </span>
                  <span>Políticas & Pagos</span>
                </button>

                <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2 text-center text-xs font-medium rounded-lg bg-white/[0.04] border border-white/10 text-[#9c8f7e] hover:text-white flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      badge
                    </span>
                    <span>Acceso Profesionales</span>
                  </Link>
                </div>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        )}
      </header>

      {/* Modals for Booking Header Options */}
      <BarbershopSelectorModal
        isOpen={directoryOpen}
        onClose={() => setDirectoryOpen(false)}
      />
      <CheckAppointmentModal
        isOpen={checkAppointmentOpen}
        onClose={() => setCheckAppointmentOpen(false)}
      />
      <PoliciesModal
        isOpen={policiesOpen}
        onClose={() => setPoliciesOpen(false)}
      />
    </>
  );
}
