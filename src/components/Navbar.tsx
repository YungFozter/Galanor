"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Scissors, Calendar, Menu, X } from "lucide-react";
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

  const handleTriggerBooking = () => {
    if (onOpenBooking) {
      onOpenBooking();
    } else {
      setDirectoryOpen(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#090a0f]/85 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Left: Brand Logo + Subtitle / Selected Barbershop */}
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
                <span className="text-[9px] uppercase tracking-[0.22em] text-[#9ca3af] -mt-0.5">
                  {variant === "booking"
                    ? "Plataforma"
                    : "Plataforma & Barber OS"}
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
            <nav className="hidden lg:flex items-center gap-6">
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
            <nav className="hidden lg:flex items-center gap-7">
              <button
                onClick={() => handleNavClick("barberias")}
                className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#f4d171]/80">
                  storefront
                </span>
                <span>Explorar Barberías</span>
              </button>

              <button
                onClick={() => setCheckAppointmentOpen(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#f4d171]/80">
                  event_available
                </span>
                <span>Consultar Mi Cita</span>
              </button>

              <button
                onClick={() => handleNavClick("servicios")}
                className="text-xs font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
              >
                Catálogo & Tendencias
              </button>

              <button
                onClick={() => handleNavClick("experiencia")}
                className="text-xs font-medium text-neutral-300 hover:text-[#f4d171] transition-colors cursor-pointer"
              >
                Experiencia Galanor
              </button>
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
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-neutral-300 hover:text-[#f4d171] hover:border-[#d4af37]/40 transition-all"
                  title="Portal para dueños y administradores de barberías"
                >
                  <span className="material-symbols-outlined text-[16px] text-[#f4d171]">
                    domain
                  </span>
                  <span>Acceso Barberías</span>
                </Link>

                <button
                  onClick={handleTriggerBooking}
                  className="relative group overflow-hidden rounded-xl p-[1px] font-medium text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 cursor-pointer"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-[#d4af37] via-[#f59e0b] to-[#b48332] opacity-85 group-hover:opacity-100 transition-opacity"></span>
                  <span className="relative flex items-center gap-2 px-4 py-2 rounded-[11px] bg-[#11141c] text-neutral-100 group-hover:bg-[#11141c]/80 transition-colors">
                    <Calendar className="w-4 h-4 text-[#f4d171]" />
                    <span className="tracking-wide font-semibold">
                      Reservar Turno
                    </span>
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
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
          <div className="lg:hidden border-b border-white/10 bg-[#0c0e15] px-5 py-4 space-y-3">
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
                    handleNavClick("barberias");
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f4d171]">
                    storefront
                  </span>
                  <span>Explorar Barberías</span>
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setCheckAppointmentOpen(true);
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f4d171]">
                    event_available
                  </span>
                  <span>Consultar Mi Cita</span>
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleNavClick("servicios");
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f4d171]">
                    content_cut
                  </span>
                  <span>Catálogo & Tendencias</span>
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleNavClick("experiencia");
                  }}
                  className="flex items-center gap-2.5 w-full text-left py-2 text-sm text-neutral-200 hover:text-[#f4d171]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#f4d171]">
                    workspace_premium
                  </span>
                  <span>Experiencia Galanor</span>
                </button>

                <div className="pt-2 border-t border-white/10 flex gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 py-2.5 text-center text-xs font-semibold rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#f4d171]">
                      domain
                    </span>
                    <span>Acceso Barberías</span>
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleTriggerBooking();
                    }}
                    className="flex-1 py-2.5 text-center text-xs font-bold rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b48332] text-[#090a0f] flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Reservar Turno</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      {/* Modals for Header Options */}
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
