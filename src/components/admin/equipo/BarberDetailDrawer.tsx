"use client";

import React, { useState, useEffect } from "react";
import { Barber } from "@/types/models";
import { BarberWorkStatus, BarberPortfolioItem, SHIFT_DEFINITIONS } from "@/types/barberTeam";
import { ComprobanteLiquidacionModal } from "./ComprobanteLiquidacionModal";
import { toast } from "sonner";

interface BarberDetailDrawerProps {
  barber: Barber | null;
  isOpen: boolean;
  onClose: () => void;
  onEditClick: (barber: Barber) => void;
  onStatusChange: (barberId: string, newStatus: BarberWorkStatus) => Promise<void> | void;
  canViewCommissions?: boolean;
  canEdit?: boolean;
  canChangeStatus?: boolean;
  isCurrentBarber?: boolean;
  isJefe?: boolean;
}

type DrawerTab = "resumen" | "horarios" | "finanzas" | "portfolio";

const DEFAULT_PORTFOLIO: BarberPortfolioItem[] = [
  {
    id: "port-1",
    title: "Mid Skin Fade Milimétrico",
    imageUrl: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=500&q=80",
    category: "fade",
    dateAdded: "Hace 3 días",
  },
  {
    id: "port-2",
    title: "Ritual Barba con Navaja Clásica",
    imageUrl: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=500&q=80",
    category: "beard",
    dateAdded: "Hace 1 semana",
  },
  {
    id: "port-3",
    title: "Pompadour Clásico con Acabado Mate",
    imageUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=500&q=80",
    category: "classic",
    dateAdded: "Hace 2 semanas",
  },
  {
    id: "port-4",
    title: "Taper Fade & Texturizado Superior",
    imageUrl: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=500&q=80",
    category: "fade",
    dateAdded: "Hace 3 semanas",
  },
];

export const BarberDetailDrawer: React.FC<BarberDetailDrawerProps> = ({
  barber,
  isOpen,
  onClose,
  onEditClick,
  onStatusChange,
  canViewCommissions = true,
  canEdit = true,
  canChangeStatus = true,
  isCurrentBarber = false,
  isJefe = true,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>("resumen");
  const [selectedPhoto, setSelectedPhoto] = useState<BarberPortfolioItem | null>(null);
  const [isLiquidating, setIsLiquidating] = useState(false);
  const [isLiquidationModalOpen, setIsLiquidationModalOpen] = useState(false);

  // Dynamic Portfolio Management
  const [portfolioItems, setPortfolioItems] = useState<BarberPortfolioItem[]>(DEFAULT_PORTFOLIO);
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [newPhotoTitle, setNewPhotoTitle] = useState("");
  const [newPhotoCategory, setNewPhotoCategory] = useState<
    "fade" | "beard" | "classic" | "color" | "treatment"
  >("fade");
  const [newPhotoUrl, setNewPhotoUrl] = useState(
    "https://images.unsplash.com/photo-1517832606589-7629c33971a6?auto=format&fit=crop&w=600&q=80"
  );

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedPhoto) {
          setSelectedPhoto(null);
        } else {
          onClose();
        }
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedPhoto, onClose]);

  // Lock body scroll to prevent background double-scroll lag & sluggishness
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouchAction = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouchAction;
    };
  }, [isOpen]);

  // If activeTab is finanzas but role cannot view commissions, fallback to resumen
  useEffect(() => {
    if (activeTab === "finanzas" && !canViewCommissions) {
      setActiveTab("resumen");
    }
  }, [activeTab, canViewCommissions]);

  if (!isOpen || !barber) return null;

  const status = barber.status || "available";
  const chairName = barber.chairName || barber.chairId || "Silla Asignada";
  const shiftType = barber.shiftType || "full";
  const shiftDef = SHIFT_DEFINITIONS[shiftType] || SHIFT_DEFINITIONS.full;
  const shiftHours = barber.shiftHours || shiftDef.hours;
  const commissionRate = barber.commissionRate || 50;
  const phone = barber.phone || "+591 7000 0000";
  const cleanPhone = phone.replace(/[^0-9]/g, "");

  const whatsappMessage = encodeURIComponent(
    `Hola ${barber.name}, te contacto desde la administración de Galanor respecto a tu turno en ${chairName}.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${whatsappMessage}`;

  // Financial simulation for the 30-day period
  const servicesCount = barber.experienceYears ? barber.experienceYears * 32 + 54 : 140;
  const grossRevenue = servicesCount * 75; // e.g. 75 Bs avg ticket
  const barberEarning = Math.round(grossRevenue * (commissionRate / 100));
  const salonProfit = grossRevenue - barberEarning;
  const estimatedTips = Math.round(servicesCount * 4.5);

  const handleRegisterLiquidation = () => {
    setIsLiquidationModalOpen(true);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 z-50 animate-in fade-in duration-150 transition-opacity"
        onClick={onClose}
      />

      {/* Main Responsive Container: Bottom Sheet on Mobile (<sm) & Centered Studio Modal on PC (sm+) */}
      <div className="fixed inset-0 z-50 pointer-events-none flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 lg:p-8">
        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto relative w-full sm:max-w-4xl lg:max-w-5xl h-[92dvh] sm:h-auto sm:max-h-[88vh] bg-[#1b1b1d] border-t sm:border border-[#4f4537]/40 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden will-change-transform transform-gpu animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150"
        >
          {/* Mobile Handle Bar */}
          <div className="sm:hidden w-12 h-1.5 rounded-full bg-[#4f4537]/60 mx-auto mt-2.5 mb-1 shrink-0" />

          {/* Modal Hero Header (Solid background for zero scroll-blur lag) */}
          <div className="p-4 sm:p-5 lg:p-6 border-b border-[#4f4537]/25 flex items-start sm:items-center justify-between gap-4 bg-[#201f21] shrink-0">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={barber.avatar}
                  alt={barber.name}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#d4a24c]/60 shadow-lg"
                />
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#1b1b1d] ${
                    status === "busy"
                      ? "bg-amber-400"
                      : status === "away"
                      ? "bg-orange-400"
                      : status === "off_duty"
                      ? "bg-[#9c8f7e]"
                      : "bg-emerald-400"
                  }`}
                />
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#131315] border border-[#4f4537]/30 text-[10px] sm:text-[11px] uppercase font-semibold text-[#f3be65] tracking-wider truncate max-w-[150px] sm:max-w-none">
                    {chairName}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border flex items-center gap-1 shrink-0 ${
                      shiftType === "morning"
                        ? "bg-amber-400/10 text-amber-300 border-amber-400/30"
                        : shiftType === "afternoon"
                        ? "bg-indigo-400/10 text-indigo-300 border-indigo-400/30"
                        : shiftType === "flexible"
                        ? "bg-purple-400/10 text-purple-300 border-purple-400/30"
                        : "bg-[#131315] text-[#d3c4b2] border-[#4f4537]/30"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[12px]">
                      {shiftDef.icon}
                    </span>
                    <span>{shiftDef.label}</span>
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                      status === "busy"
                        ? "bg-amber-400/10 text-amber-400 border-amber-400/30"
                        : status === "away"
                        ? "bg-orange-400/10 text-orange-400 border-orange-400/30"
                        : status === "off_duty"
                        ? "bg-[#353437]/50 text-[#9c8f7e] border-[#4f4537]/30"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    }`}
                  >
                    {status === "busy"
                      ? "En Servicio"
                      : status === "away"
                      ? "En Pausa"
                      : status === "off_duty"
                      ? "Fuera de Turno"
                      : "Disponible"}
                  </span>
                </div>

                <h2 className="font-serif text-lg sm:text-2xl font-semibold text-[#e5e1e4] mt-1 truncate">
                  {barber.name}
                </h2>
                <p className="text-xs text-[#d4a24c] font-medium truncate">{barber.role}</p>

                <div className="flex items-center gap-2.5 text-xs text-[#9c8f7e] mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-[#f3be65] font-semibold">
                    ★ {barber.rating}
                    <span className="text-[#9c8f7e] font-normal">
                      ({barber.reviewCount} reseñas)
                    </span>
                  </span>
                  <span>•</span>
                  <span>{barber.experienceYears} años experiencia</span>
                </div>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* WhatsApp direct pill (shortcut in header) */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir WhatsApp directo"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] text-xs font-semibold transition-colors duration-150 shadow-sm"
              >
                <span className="material-symbols-outlined text-[17px]">chat</span>
                <span>WhatsApp</span>
              </a>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => onEditClick(barber)}
                  title="Editar perfil del barbero"
                  className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#f3be65] text-xs font-semibold transition-colors duration-150"
                >
                  <span className="material-symbols-outlined text-[17px]">edit</span>
                  <span className="hidden sm:inline">Editar</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                title="Cerrar ficha (Esc)"
                className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4] flex items-center justify-center transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation Bar (Solid background, touch momentum scroll) */}
          <div className="px-4 sm:px-6 border-b border-[#4f4537]/25 flex items-center gap-4 sm:gap-6 text-xs font-semibold overflow-x-auto bg-[#1b1b1d] shrink-0 no-scrollbar [-webkit-overflow-scrolling:touch]">
            <button
              type="button"
              onClick={() => setActiveTab("resumen")}
              className={`py-3.5 border-b-2 transition-colors duration-150 flex items-center gap-1.5 shrink-0 ${
                activeTab === "resumen"
                  ? "border-[#f3be65] text-[#f3be65]"
                  : "border-transparent text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">badge</span>
              <span>Ficha & Contacto</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("horarios")}
              className={`py-3.5 border-b-2 transition-colors duration-150 flex items-center gap-1.5 shrink-0 ${
                activeTab === "horarios"
                  ? "border-[#f3be65] text-[#f3be65]"
                  : "border-transparent text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">calendar_month</span>
              <span>Turnos Semanales</span>
            </button>

            {canViewCommissions && (
              <button
                type="button"
                onClick={() => setActiveTab("finanzas")}
                className={`py-3.5 border-b-2 transition-colors duration-150 flex items-center gap-1.5 shrink-0 ${
                  activeTab === "finanzas"
                    ? "border-[#f3be65] text-[#f3be65]"
                    : "border-transparent text-[#9c8f7e] hover:text-[#e5e1e4]"
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">account_balance_wallet</span>
                <span>{isJefe ? "Comisiones & Finanzas" : "Mis Comisiones"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab("portfolio")}
              className={`py-3.5 border-b-2 transition-colors duration-150 flex items-center gap-1.5 shrink-0 ${
                activeTab === "portfolio"
                  ? "border-[#f3be65] text-[#f3be65]"
                  : "border-transparent text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">photo_library</span>
              <span>Portfolio & Cortes</span>
            </button>
          </div>

          {/* Tab Content Container with GPU scroll acceleration and momentum */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 overscroll-contain [-webkit-overflow-scrolling:touch] will-change-scroll transform-gpu">
            {/* TAB 1: RESUMEN & CONTACTO (DUAL PANE ON PC / FLUID ON MOBILE) */}
            {activeTab === "resumen" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Left Column (Span 5 on Desktop): Physical Station & Quick Channels */}
                <div className="lg:col-span-5 space-y-4 sm:space-y-5">
                  {/* Puesto Físico & Relevo de Turno (Hot-Chair Station) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-3.5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                          chair
                        </span>
                        <span className="text-xs uppercase tracking-wider text-[#e5e1e4] font-semibold">
                          Puesto Físico & Relevo
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#131315] border border-[#4f4537]/30 text-[11px] font-semibold text-[#f3be65]">
                        {chairName}
                      </span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                          Franja Horaria Asignada
                        </span>
                        <div className="flex items-center gap-1.5 text-[#e5e1e4] font-medium">
                          <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
                            {shiftDef.icon}
                          </span>
                          <span className="font-semibold">{shiftDef.label}</span>
                        </div>
                        <div className="font-mono text-xs text-[#d3c4b2]">{shiftHours}</div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                          Dinámica de Relevo en Silla
                        </span>
                        <div className="text-[11px] text-[#d3c4b2] leading-relaxed">
                          {shiftType === "morning" && (
                            <span>
                              Releva a las <strong>14:30</strong>. Entrega la silla esterilizada y con toallas limpias al colega del turno tarde.
                            </span>
                          )}
                          {shiftType === "afternoon" && (
                            <span>
                              Ingresa a las <strong>14:30</strong>. Verifica navajas, toallas limpias y toma posesión de la silla para clientes vespertinos.
                            </span>
                          )}
                          {shiftType === "full" && (
                            <span>Jornada completa. Uso continuo y prioritario de la estación durante todo el día comercial.</span>
                          )}
                          {shiftType === "flexible" && (
                            <span>Horario dinámico según picos de demanda y asignaciones de recepción.</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Fast Handover Action Button */}
                    <div className="pt-2 border-t border-[#4f4537]/20 flex items-center justify-between gap-2.5 flex-wrap">
                      <div className="text-[11px] text-[#9c8f7e]">
                        Estado:{" "}
                        <strong
                          className={
                            status === "off_duty"
                              ? "text-[#9c8f7e]"
                              : status === "busy"
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }
                        >
                          {status === "off_duty"
                            ? "Fuera de turno (Libre)"
                            : status === "busy"
                            ? "En servicio con cliente"
                            : "Disponible en estación"}
                        </strong>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextStatus: BarberWorkStatus =
                            status === "off_duty" ? "available" : "off_duty";
                          onStatusChange(barber.id, nextStatus);
                          toast.success(
                            nextStatus === "available"
                              ? `${barber.name} ingresó a ${chairName} (Disponible)`
                              : `Relevo efectuado: ${barber.name} liberó ${chairName}`
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors duration-150 ${
                          status === "off_duty"
                            ? "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                            : "bg-[#2a2a2c] hover:bg-[#353437] text-[#f3be65] border-[#4f4537]/40"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          {status === "off_duty" ? "login" : "swap_horiz"}
                        </span>
                        <span>
                          {status === "off_duty"
                            ? "Habilitar Turno"
                            : "Efectuar Relevo"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Canales de Comunicación Directa */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-3 shadow-sm">
                    <span className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold block">
                      Canales de Comunicación Directa
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] text-xs font-semibold transition-colors duration-150 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[18px]">chat</span>
                        <span>WhatsApp Directo</span>
                      </a>

                      <a
                        href={`tel:${cleanPhone}`}
                        className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] border border-[#4f4537]/40 text-[#e5e1e4] text-xs font-semibold transition-colors duration-150 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                          call
                        </span>
                        <span>Llamar al Móvil</span>
                      </a>
                    </div>

                    <div className="pt-2 border-t border-[#4f4537]/20 flex items-center justify-between text-xs text-[#9c8f7e] flex-wrap gap-2">
                      <span>Teléfono: <strong className="text-[#e5e1e4]">{barber.phone || "No registrado"}</strong></span>
                      <span>Email: <strong className="text-[#e5e1e4]">{barber.email || "No registrado"}</strong></span>
                    </div>

                    <a
                      href={`/admin/agenda?barberId=${barber.id}`}
                      className="w-full h-11 rounded-xl bg-[#131315] hover:bg-[#1b1b1d] border border-[#f3be65]/40 text-xs font-semibold text-[#f3be65] flex items-center justify-center gap-2 transition-all shadow-sm mt-1"
                    >
                      <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                      <span>Ver Agenda de Citas Hoy ({barber.name})</span>
                    </a>
                  </div>
                </div>

                {/* Right Column (Span 7 on Desktop): Profile, Specialties & Supervision */}
                <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                  {/* Bio & Professional Profile */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-2.5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold">
                        Perfil Profesional & Filosofía de Corte
                      </span>
                      <span className="text-xs text-[#9c8f7e]">
                        {barber.experienceYears} años de trayectoria
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#d3c4b2] leading-relaxed p-4 rounded-xl bg-[#131315] border border-[#4f4537]/25">
                      {barber.bio ||
                        "Especialista en visagismo masculino, corte a navaja y diseño de barbas simétricas adaptadas a las facciones de cada cliente con técnicas artesanales tradicionales y acabados contemporáneos."}
                    </p>
                  </div>

                  {/* Specialties Tags */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-3 shadow-sm">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                      Técnicas y Especialidades Certificadas
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {barber.specialties?.map((spec, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                            check_circle
                          </span>
                          <span>{spec}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Quick Status Control */}
                  {canChangeStatus && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold">
                          Supervisión de Estado Operativo
                        </span>
                        <span className="text-[11px] text-[#f3be65]">
                          {isJefe ? "Acción Inmediata del Jefe" : "Mi Estado"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => onStatusChange(barber.id, "available")}
                          className={`py-2.5 px-3 rounded-xl border text-center font-medium transition-colors duration-150 ${
                            status === "available"
                              ? "bg-emerald-500/20 border-emerald-400 text-emerald-400 font-semibold"
                              : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                          }`}
                        >
                          🟢 Disponible
                        </button>
                        <button
                          type="button"
                          onClick={() => onStatusChange(barber.id, "busy")}
                          className={`py-2.5 px-3 rounded-xl border text-center font-medium transition-colors duration-150 ${
                            status === "busy"
                              ? "bg-amber-400/20 border-amber-400 text-amber-400 font-semibold"
                              : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                          }`}
                        >
                          🟡 En Servicio
                        </button>
                        <button
                          type="button"
                          onClick={() => onStatusChange(barber.id, "away")}
                          className={`py-2.5 px-3 rounded-xl border text-center font-medium transition-colors duration-150 ${
                            status === "away"
                              ? "bg-orange-400/20 border-orange-400 text-orange-400 font-semibold"
                              : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                          }`}
                        >
                          ⏸️ En Pausa
                        </button>
                        <button
                          type="button"
                          onClick={() => onStatusChange(barber.id, "off_duty")}
                          className={`py-2.5 px-3 rounded-xl border text-center font-medium transition-colors duration-150 ${
                            status === "off_duty"
                              ? "bg-[#353437] border-[#4f4537] text-[#e5e1e4] font-semibold"
                              : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                          }`}
                        >
                          ⚪ Fuera
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: HORARIOS & TURNOS SEMANALES (RESPONSIVE GRID) */}
            {activeTab === "horarios" && (
              <div className="space-y-6">
                {/* Header Summary Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 shadow-sm">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-center text-[#f3be65]">
                      <span className="material-symbols-outlined text-[24px]">schedule</span>
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#9c8f7e] block">
                        Carga Horaria Semanal Programada
                      </span>
                      <span className="font-serif text-xl sm:text-2xl font-semibold text-[#e5e1e4]">
                        {shiftType === "morning"
                          ? "33 Horas Semanales"
                          : shiftType === "afternoon"
                          ? "36 Horas Semanales"
                          : shiftType === "flexible"
                          ? "Horario Rotativo / Por Citas"
                          : "48 Horas Semanales"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
                      {shiftDef.label} ({shiftHours})
                    </span>
                    <a
                      href={`/admin/agenda?barberId=${barber.id}&view=semana`}
                      className="px-3.5 py-1.5 rounded-full bg-[#131315] hover:bg-[#2a2a2c] text-[#f3be65] border border-[#f3be65]/40 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[16px]">calendar_view_week</span>
                      <span>Agenda Semanal</span>
                    </a>
                  </div>
                </div>

                {/* Days of the Week Grid: 2 Columns on Desktop */}
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block mb-2">
                    Cronograma de Operación Semanal (Lunes a Domingo)
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { key: "lunes", label: "Lunes", schedule: shiftHours, active: true },
                      { key: "martes", label: "Martes", schedule: shiftHours, active: true },
                      { key: "miercoles", label: "Miércoles", schedule: shiftHours, active: true },
                      { key: "jueves", label: "Jueves", schedule: shiftHours, active: true },
                      { key: "viernes", label: "Viernes", schedule: shiftHours, active: true },
                      { key: "sabado", label: "Sábado", schedule: shiftHours, active: true },
                      { key: "domingo", label: "Domingo", schedule: "Franco Semanal", active: false },
                    ].map((day) => (
                      <div
                        key={day.key}
                        className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between text-xs hover:border-[#f3be65]/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              day.active ? "bg-emerald-400" : "bg-[#4f4537]"
                            }`}
                          />
                          <span className="font-semibold text-[#e5e1e4] w-24">{day.label}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-xs ${
                              day.active ? "text-[#f3be65]" : "text-[#9c8f7e]"
                            }`}
                          >
                            {day.schedule}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase ${
                              day.active
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-[#201f21] text-[#9c8f7e]"
                            }`}
                          >
                            {day.active ? "Activo" : "Franco"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: FINANZAS & COMISIONES (RESPONSIVE KPI ROW & 2-COLUMN SPLIT) */}
            {activeTab === "finanzas" && (
              <div className="space-y-6">
                {/* Confidentiality Alert / Personal Notice */}
                <div className="p-3.5 rounded-xl bg-[#d4a24c]/10 border border-[#d4a24c]/30 flex items-center gap-2.5 text-xs text-[#f3be65]">
                  <span className="material-symbols-outlined text-[18px]">
                    {isJefe ? "lock" : "account_circle"}
                  </span>
                  <span>
                    {isJefe ? (
                      <>
                        <strong>Información Confidencial:</strong> Este desglose solo es visible para el Jefe / Propietario de Galanor.
                      </>
                    ) : (
                      <>
                        <strong>Tus Honorarios Personales:</strong> Este desglose refleja tus ingresos acumulados según el pacto de {commissionRate}% acordado con la administración.
                      </>
                    )}
                  </span>
                </div>

                {/* 4 KPIs in 1 Row on PC (2 on Mobile) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                      {isJefe ? "Facturación Bruta (30d)" : "Facturación Atribuida"}
                    </span>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-[#e5e1e4]">
                      Bs. {grossRevenue.toLocaleString("es-BO")},00
                    </div>
                    <span className="text-[11px] text-emerald-400 font-medium">
                      {servicesCount} servicios completados
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                      Comisión Acordada
                    </span>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-[#f3be65]">
                      {commissionRate}%
                    </div>
                    <span className="text-[11px] text-[#d3c4b2]">
                      Sobre servicios de barbería
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#201f21] border border-[#f3be65]/40 space-y-1 shadow-sm">
                    <span className="text-[10px] uppercase tracking-wider text-[#f3be65] font-semibold block">
                      {isJefe ? "Neto a Barbero" : "Tus Honorarios Netos"}
                    </span>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-[#f3be65]">
                      Bs. {barberEarning.toLocaleString("es-BO")},00
                    </div>
                    <span className="text-[11px] text-[#d3c4b2]">
                      Comisión {commissionRate}%
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                      {isJefe ? "Retención Salón" : "Propinas Registradas"}
                    </span>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-[#e5e1e4]">
                      Bs. {(isJefe ? salonProfit : estimatedTips).toLocaleString("es-BO")},00
                    </div>
                    <span className="text-[11px] text-emerald-400">
                      {isJefe ? `Margen ${100 - commissionRate}%` : "100% para ti"}
                    </span>
                  </div>
                </div>

                {/* 2 Balanced Columns on PC for Analytical Split */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="p-5 rounded-2xl bg-[#131315] border border-[#4f4537]/30 space-y-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                      Desglose de Liquidación Analítica
                    </span>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between py-2 border-b border-[#4f4537]/20">
                        <span className="text-[#d3c4b2]">
                          {isJefe ? `Ganancia Neta Barbero (${commissionRate}%):` : "Tus Honorarios Netos:"}
                        </span>
                        <strong className="text-[#f3be65] font-mono text-sm">
                          Bs. {barberEarning.toLocaleString("es-BO")},00
                        </strong>
                      </div>

                      {isJefe && (
                        <div className="flex justify-between py-2 border-b border-[#4f4537]/20">
                          <span className="text-[#d3c4b2]">Retención Margen Salón ({100 - commissionRate}%):</span>
                          <strong className="text-[#e5e1e4] font-mono text-sm">
                            Bs. {salonProfit.toLocaleString("es-BO")},00
                          </strong>
                        </div>
                      )}

                      <div className="flex justify-between py-2">
                        <span className="text-[#d3c4b2]">Propinas de Clientes (100% Barbero):</span>
                        <strong className="text-emerald-400 font-mono text-sm">
                          + Bs. {estimatedTips.toLocaleString("es-BO")},00
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold block mb-1">
                        Acción de Liquidación
                      </span>
                      <p className="text-xs text-[#d3c4b2] leading-relaxed">
                        {isJefe
                          ? "Al registrar la liquidación, el sistema genera el balance correspondiente al período quincenal y emite el recibo para contabilidad de Galanor."
                          : "Tus honorarios se liquidan quincenalmente de acuerdo a los cortes registrados en caja y validados por la administración."}
                      </p>
                    </div>

                    {isJefe ? (
                      <button
                        type="button"
                        disabled={isLiquidating}
                        onClick={handleRegisterLiquidation}
                        className="w-full h-11 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs sm:text-sm font-semibold shadow-md shadow-[#d4a24c]/20 hover:brightness-105 active:scale-[0.98] transition-transform duration-150 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                        <span>
                          {isLiquidating ? "Registrando Liquidación..." : "Registrar Liquidación & Emitir Comprobante"}
                        </span>
                      </button>
                    ) : (
                      <div className="text-center text-[11px] text-[#9c8f7e] italic p-3 rounded-xl bg-[#131315] border border-[#4f4537]/20">
                        Liquidaciones programadas cada día 15 y 30 de cada mes.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PORTFOLIO & CORTES (4 COLUMNS ON PC) */}
            {activeTab === "portfolio" && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                      Galería de Trabajos & Medios
                    </span>
                    <span className="text-xs text-[#d3c4b2]">
                      Fotografías de cortes destacados realizados por {barber.name} ({portfolioItems.length} trabajos)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingPhoto(!isAddingPhoto)}
                    className="px-3.5 py-2 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs text-[#f3be65] font-semibold border border-[#4f4537]/30 transition-colors duration-150 flex items-center gap-1.5 self-start sm:self-center shadow-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      {isAddingPhoto ? "close" : "add_photo_alternate"}
                    </span>
                    <span>{isAddingPhoto ? "Cancelar" : "Agregar Nuevo Trabajo"}</span>
                  </button>
                </div>

                {/* Inline Creation Card for New Portfolio Item */}
                {isAddingPhoto && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newPhotoTitle.trim()) {
                        toast.error("Ingresa un título para el trabajo");
                        return;
                      }
                      const newItem: BarberPortfolioItem = {
                        id: `port-${Date.now().toString(36)}`,
                        title: newPhotoTitle.trim(),
                        imageUrl:
                          newPhotoUrl ||
                          "https://images.unsplash.com/photo-1517832606589-7629c33971a6?auto=format&fit=crop&w=600&q=80",
                        category: newPhotoCategory,
                        dateAdded: "Hoy",
                      };
                      setPortfolioItems((prev) => [newItem, ...prev]);
                      setIsAddingPhoto(false);
                      setNewPhotoTitle("");
                      toast.success(`Corte añadido al portfolio de ${barber.name}`);
                    }}
                    className="p-4 sm:p-5 rounded-2xl bg-[#131315] border border-[#f3be65]/40 space-y-4 animate-in fade-in duration-150 shadow-xl"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#f3be65] uppercase tracking-wider">
                        Publicar Nuevo Trabajo en Portfolio
                      </span>
                      <span className="text-[11px] text-[#9c8f7e]">
                        Galanor Nocturne Media
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-[#9c8f7e] uppercase tracking-wider block mb-1">
                          Título o Técnica Realizada
                        </label>
                        <input
                          type="text"
                          required
                          value={newPhotoTitle}
                          onChange={(e) => setNewPhotoTitle(e.target.value)}
                          placeholder="Ej: High Skin Fade & Textura Superior"
                          className="w-full h-10 px-3 rounded-xl bg-[#201f21] border border-[#4f4537]/40 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-[#9c8f7e] uppercase tracking-wider block mb-1">
                          Categoría Técnica
                        </label>
                        <select
                          value={newPhotoCategory}
                          onChange={(e) =>
                            setNewPhotoCategory(
                              e.target.value as "fade" | "beard" | "classic" | "color" | "treatment"
                            )
                          }
                          className="w-full h-10 px-3 rounded-xl bg-[#201f21] border border-[#4f4537]/40 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                        >
                          <option value="fade">Fade & Degradados</option>
                          <option value="beard">Diseño & Ritual de Barba</option>
                          <option value="classic">Cortes Clásicos Gentleman</option>
                          <option value="color">Colorimetría & Matices</option>
                          <option value="treatment">Tratamiento & Spa Capilar</option>
                        </select>
                      </div>
                    </div>

                    {/* Presets Selector */}
                    <div>
                      <label className="text-[11px] text-[#9c8f7e] uppercase tracking-wider block mb-1.5">
                        Seleccionar Foto de Estudio o URL Personalizada
                      </label>
                      <div className="grid grid-cols-4 gap-2 mb-2">
                        {[
                          {
                            url: "https://images.unsplash.com/photo-1517832606589-7629c33971a6?auto=format&fit=crop&w=600&q=80",
                            label: "Fade Textura",
                          },
                          {
                            url: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=600&q=80",
                            label: "Skin Fade",
                          },
                          {
                            url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80",
                            label: "Barba Navaja",
                          },
                          {
                            url: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=600&q=80",
                            label: "Gentleman",
                          },
                        ].map((preset, idx) => (
                          <div
                            key={idx}
                            onClick={() => setNewPhotoUrl(preset.url)}
                            className={`relative aspect-square rounded-xl overflow-hidden border cursor-pointer transition-all ${
                              newPhotoUrl === preset.url
                                ? "border-[#f3be65] ring-2 ring-[#f3be65]/50 scale-[1.02]"
                                : "border-[#4f4537]/40 opacity-70 hover:opacity-100"
                            }`}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-black/80 px-1 py-0.5 text-[9px] text-center text-[#e5e1e4] truncate">
                              {preset.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      <input
                        type="url"
                        value={newPhotoUrl}
                        onChange={(e) => setNewPhotoUrl(e.target.value)}
                        placeholder="O pega aquí una URL directa de imagen (https://...)"
                        className="w-full h-9 px-3 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAddingPhoto(false)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#201f21] text-xs text-[#9c8f7e] hover:text-[#e5e1e4]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs font-semibold shadow-md hover:brightness-105"
                      >
                        Guardar Trabajo en Portfolio
                      </button>
                    </div>
                  </form>
                )}

                {/* Photos Grid: 4 columns on PC, 2 on mobile */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {portfolioItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedPhoto(item)}
                      className="group relative rounded-2xl overflow-hidden aspect-square border border-[#4f4537]/40 hover:border-[#f3be65]/50 cursor-pointer shadow-md transition-colors duration-150"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />

                      {/* Delete button (Solo si tiene permisos) */}
                      {(canEdit || isCurrentBarber) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPortfolioItems((prev) => prev.filter((p) => p.id !== item.id));
                            toast.info("Trabajo eliminado del portfolio");
                          }}
                          title="Eliminar foto del portfolio"
                          className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/70 hover:bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-150 p-3 flex flex-col justify-end">
                        <span className="text-xs font-semibold text-[#e5e1e4] leading-tight line-clamp-2">
                          {item.title}
                        </span>
                        <div className="flex items-center justify-between mt-1 text-[10px]">
                          <span className="text-[#f3be65] font-mono">
                            {item.dateAdded}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-black/60 text-[#9c8f7e] uppercase font-mono">
                            {item.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comprobante de Liquidación Modal */}
      <ComprobanteLiquidacionModal
        isOpen={isLiquidationModalOpen}
        onClose={() => setIsLiquidationModalOpen(false)}
        barber={barber}
      />

      {/* Lightbox Photo Preview Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-60 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="max-w-lg w-full bg-[#1b1b1d] rounded-2xl overflow-hidden border border-[#4f4537]/50 shadow-2xl space-y-3 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto.imageUrl}
              alt={selectedPhoto.title}
              className="w-full h-80 object-cover rounded-xl"
            />
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-serif text-base font-semibold text-[#e5e1e4]">
                  {selectedPhoto.title}
                </h4>
                <p className="text-xs text-[#9c8f7e]">Trabajo realizado por {barber.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="px-3 py-1.5 rounded-lg bg-[#201f21] text-xs text-[#d3c4b2] hover:text-[#e5e1e4]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
