"use client";

import React, { useState, useEffect } from "react";
import { Barber } from "@/types/models";
import { BarberWorkStatus, BarberPortfolioItem, SHIFT_DEFINITIONS } from "@/types/barberTeam";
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
    `Hola ${barber.name}, te contacto desde la administración de Galanor respecto a tu turno.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${whatsappMessage}`;

  // Financial simulation for the 30-day period
  const servicesCount = barber.experienceYears ? barber.experienceYears * 32 + 54 : 140;
  const grossRevenue = servicesCount * 75; // e.g. 75 Bs avg ticket
  const barberEarning = Math.round(grossRevenue * (commissionRate / 100));
  const salonProfit = grossRevenue - barberEarning;
  const estimatedTips = Math.round(servicesCount * 4.5);

  const handleRegisterLiquidation = () => {
    setIsLiquidating(true);
    setTimeout(() => {
      setIsLiquidating(false);
      toast.success(
        `Liquidación de Bs. ${barberEarning.toLocaleString("es-BO")},00 registrada para ${barber.name}`
      );
    }, 600);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 animate-fade-in transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#1b1b1d] border-l border-[#4f4537]/40 shadow-2xl flex flex-col animate-slide-left overflow-hidden">
        {/* Drawer Header */}
        <div className="p-5 sm:p-6 border-b border-[#4f4537]/20 flex items-start justify-between gap-4 bg-[#201f21]/80 shrink-0">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={barber.avatar}
                alt={barber.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#d4a24c]/60 shadow-lg"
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
                <span className="px-2 py-0.5 rounded-md bg-[#131315] border border-[#4f4537]/30 text-[10px] uppercase font-semibold text-[#f3be65] tracking-wider">
                  {chairName}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border flex items-center gap-1 ${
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
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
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

              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#e5e1e4] mt-1 truncate">
                {barber.name}
              </h2>
              <p className="text-xs text-[#d4a24c] font-medium">{barber.role}</p>

              <div className="flex items-center gap-3 text-xs text-[#9c8f7e] mt-1">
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

          <div className="flex items-center gap-1.5 shrink-0">
            {canEdit && (
              <button
                type="button"
                onClick={() => onEditClick(barber)}
                title="Editar perfil del barbero"
                className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#f3be65] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              title="Cerrar panel"
              className="w-9 h-9 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4] flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Navigation */}
        <div className="px-5 border-b border-[#4f4537]/20 flex items-center gap-4 text-xs font-semibold overflow-x-auto bg-[#1b1b1d] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("resumen")}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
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
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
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
              className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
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
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === "portfolio"
                ? "border-[#f3be65] text-[#f3be65]"
                : "border-transparent text-[#9c8f7e] hover:text-[#e5e1e4]"
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">photo_library</span>
            <span>Portfolio & Cortes</span>
          </button>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: RESUMEN & CONTACTO */}
          {activeTab === "resumen" && (
            <div className="space-y-6">
              {/* Puesto Físico & Relevo de Turno (Hot-Chair Station) */}
              <div className="p-4 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                      chair
                    </span>
                    <span className="text-xs uppercase tracking-wider text-[#e5e1e4] font-semibold">
                      Puesto Físico Asignado & Relevo
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#131315] border border-[#4f4537]/30 text-[11px] font-semibold text-[#f3be65]">
                    {chairName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                      Franja Horaria de Turno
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
                    <div className="text-[11px] text-[#d3c4b2] leading-tight">
                      {shiftType === "morning" && (
                        <span>
                          Releva a las <strong>14:30</strong>. Entrega el puesto desinfectado y con toallas limpias al colega de la tarde.
                        </span>
                      )}
                      {shiftType === "afternoon" && (
                        <span>
                          Ingresa a las <strong>14:30</strong>. Verifica inventario, navajas y toma posesión de la silla limpia.
                        </span>
                      )}
                      {shiftType === "full" && (
                        <span>Jornada completa. Uso continuo y prioritario de la estación durante todo el día comercial.</span>
                      )}
                      {shiftType === "flexible" && (
                        <span>Horario rotativo según la demanda del día y asignaciones de recepción.</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Fast handover action button for Jefe */}
                <div className="pt-2 border-t border-[#4f4537]/20 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-[11px] text-[#9c8f7e]">
                    Estado en estación:{" "}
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
                        ? "Fuera de turno (Puesto liberado)"
                        : status === "busy"
                        ? "En servicio con cliente"
                        : "Disponible en el puesto"}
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
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all ${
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
                        ? "Habilitar Turno en Silla"
                        : "Efectuar Relevo / Liberar"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Quick Communication Box */}
              <div className="p-4 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-3">
                <span className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold block">
                  Canales de Comunicación Directa
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] text-xs font-semibold transition-all shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">chat</span>
                    <span>WhatsApp Directo</span>
                  </a>

                  <a
                    href={`tel:${cleanPhone}`}
                    className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#2a2a2c] hover:bg-[#353437] border border-[#4f4537]/40 text-[#e5e1e4] text-xs font-semibold transition-all shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                      call
                    </span>
                    <span>Llamada Telefónica</span>
                  </a>
                </div>

                <div className="pt-2 border-t border-[#4f4537]/20 flex items-center justify-between text-xs text-[#9c8f7e]">
                  <span>Teléfono: <strong className="text-[#e5e1e4]">{barber.phone || "No registrado"}</strong></span>
                  <span>Email: <strong className="text-[#e5e1e4]">{barber.email || "No registrado"}</strong></span>
                </div>
              </div>

              {/* Bio & Professional Profile */}
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                  Perfil & Filosofía de Estilo
                </span>
                <p className="text-xs sm:text-sm text-[#d3c4b2] leading-relaxed p-4 rounded-xl bg-[#131315] border border-[#4f4537]/30">
                  {barber.bio ||
                    "Especialista en visagismo masculino, corte a navaja y diseño de barbas simétricas adaptadas a las facciones de cada cliente."}
                </p>
              </div>

              {/* Specialties Tags */}
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                  Técnicas y Especialidades Certificadas
                </span>
                <div className="flex flex-wrap gap-2">
                  {barber.specialties?.map((spec, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#e5e1e4] flex items-center gap-1.5"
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
                <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold">
                      Supervisión de Estado Operativo
                    </span>
                    <span className="text-[11px] text-[#f3be65]">
                      {isJefe ? "Acción del Jefe" : "Mi Estado"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onStatusChange(barber.id, "available")}
                      className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                        status === "available"
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-400"
                          : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                      }`}
                    >
                      🟢 Disponible
                    </button>
                    <button
                      type="button"
                      onClick={() => onStatusChange(barber.id, "busy")}
                      className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                        status === "busy"
                          ? "bg-amber-400/20 border-amber-400 text-amber-400"
                          : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                      }`}
                    >
                      🟡 En Servicio
                    </button>
                    <button
                      type="button"
                      onClick={() => onStatusChange(barber.id, "away")}
                      className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                        status === "away"
                          ? "bg-orange-400/20 border-orange-400 text-orange-400"
                          : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                      }`}
                    >
                      ⏸️ En Pausa
                    </button>
                    <button
                      type="button"
                      onClick={() => onStatusChange(barber.id, "off_duty")}
                      className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                        status === "off_duty"
                          ? "bg-[#353437] border-[#4f4537] text-[#e5e1e4]"
                          : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
                      }`}
                    >
                      ⚪ Fuera
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: HORARIOS & TURNOS SEMANALES */}
          {activeTab === "horarios" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#131315] flex items-center justify-center text-[#f3be65]">
                    <span className="material-symbols-outlined text-[20px]">schedule</span>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] block">
                      Carga Horaria Semanal
                    </span>
                    <span className="font-serif text-lg font-semibold text-[#e5e1e4]">
                      {shiftType === "morning"
                        ? "33 Horas Semanales"
                        : shiftType === "afternoon"
                        ? "36 Horas Semanales"
                        : shiftType === "flexible"
                        ? "Horario Rotativo"
                        : "48 Horas Semanales"}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
                  {shiftDef.label}
                </span>
              </div>

              {/* Weekly Schedule Days List */}
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block mb-2">
                  Jornada Semanal ({shiftDef.label}: {shiftHours})
                </span>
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
                    className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          day.active ? "bg-emerald-400" : "bg-[#4f4537]"
                        }`}
                      />
                      <span className="font-semibold text-[#e5e1e4] w-20">{day.label}</span>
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
          )}

          {/* TAB 3: FINANZAS & COMISIONES */}
          {activeTab === "finanzas" && (
            <div className="space-y-5">
              {/* Confidentiality Alert / Personal Notice */}
              <div className="p-3 rounded-xl bg-[#d4a24c]/10 border border-[#d4a24c]/30 flex items-center gap-2.5 text-xs text-[#f3be65]">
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

              {/* 30-Day Period KPI Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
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
                  <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold">
                    Comisión Acordada
                  </span>
                  <div className="font-serif text-xl sm:text-2xl font-semibold text-[#f3be65]">
                    {commissionRate}%
                  </div>
                  <span className="text-[11px] text-[#d3c4b2]">
                    Sobre servicios de barbería
                  </span>
                </div>
              </div>

              {/* Split Breakdown */}
              <div className="p-4 rounded-xl bg-[#131315] border border-[#4f4537]/30 space-y-3">
                <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                  {isJefe ? "Liquidación Estimada del Período" : "Tus Ganancias a Percibir"}
                </span>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[#4f4537]/20">
                    <span className="text-[#d3c4b2]">
                      {isJefe ? `Ganancia Neta Barbero (${commissionRate}%):` : "Tus Honorarios Netos:"}
                    </span>
                    <strong className="text-[#f3be65] font-mono text-sm">
                      Bs. {barberEarning.toLocaleString("es-BO")},00
                    </strong>
                  </div>

                  {isJefe && (
                    <div className="flex justify-between py-1.5 border-b border-[#4f4537]/20">
                      <span className="text-[#d3c4b2]">Retención Margen Salón ({100 - commissionRate}%):</span>
                      <strong className="text-[#e5e1e4] font-mono text-sm">
                        Bs. {salonProfit.toLocaleString("es-BO")},00
                      </strong>
                    </div>
                  )}

                  <div className="flex justify-between py-1.5">
                    <span className="text-[#d3c4b2]">Propinas Registradas (100% Barbero):</span>
                    <strong className="text-emerald-400 font-mono text-sm">
                      + Bs. {estimatedTips.toLocaleString("es-BO")},00
                    </strong>
                  </div>
                </div>

                {isJefe ? (
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={isLiquidating}
                      onClick={handleRegisterLiquidation}
                      className="w-full h-11 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs sm:text-sm font-semibold shadow-md shadow-[#d4a24c]/20 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                      <span>
                        {isLiquidating ? "Registrando..." : "Registrar Liquidación de Turnos"}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-2 text-center text-[11px] text-[#9c8f7e] italic p-2 rounded-lg bg-[#201f21]">
                    Tus liquidaciones se abonan periódicamente a través de la administración central de Galanor.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: PORTFOLIO & CORTES (MEDIOS) */}
          {activeTab === "portfolio" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                    Galería de Trabajos & Medios
                  </span>
                  <span className="text-[11px] text-[#d3c4b2]">
                    Fotografías de cortes destacados realizados por {barber.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info("Función de subida de fotos lista para vincular a Cloudinary/S3")}
                  className="px-3 py-1.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs text-[#f3be65] font-semibold border border-[#4f4537]/30 transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                  <span>Subir Foto</span>
                </button>
              </div>

              {/* Photos Grid */}
              <div className="grid grid-cols-2 gap-3">
                {DEFAULT_PORTFOLIO.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedPhoto(item)}
                    className="group relative rounded-xl overflow-hidden aspect-square border border-[#4f4537]/40 cursor-pointer shadow-md"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-90 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                      <span className="text-xs font-semibold text-[#e5e1e4] leading-tight">
                        {item.title}
                      </span>
                      <span className="text-[10px] text-[#f3be65] mt-0.5">
                        {item.dateAdded}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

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

