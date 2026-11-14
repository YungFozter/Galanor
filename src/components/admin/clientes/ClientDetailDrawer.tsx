"use client";

import React, { useState, useEffect } from "react";
import { Client } from "@/types/models";
import { toast } from "sonner";

interface ClientDetailDrawerProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onEditClient?: (client: Client) => void;
  onUpdateClientPoints?: (clientId: string, newPoints: number, newStamps: number) => Promise<void> | void;
  canEdit?: boolean;
}

type ClientTab = "ficha" | "fidelidad" | "historial";

export const ClientDetailDrawer: React.FC<ClientDetailDrawerProps> = ({
  client,
  isOpen,
  onClose,
  onEditClient,
  onUpdateClientPoints,
  canEdit = true,
}) => {
  const [activeTab, setActiveTab] = useState<ClientTab>("ficha");
  const [isAddingPoints, setIsAddingPoints] = useState(false);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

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

  if (!isOpen || !client) return null;

  const isGold = client.tier === "Oro";
  const cleanPhone = client.phone.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hola ${client.name}, te contactamos desde Galanor Atelier respecto a tu ficha y próximas reservas.`
  )}`;

  const currentStamps = client.loyaltyStamps ?? Math.min(10, client.totalVisits % 10 || 1);
  const remainingStamps = Math.max(0, 10 - currentStamps);

  const handleAddVisitAndPoints = async () => {
    try {
      setIsAddingPoints(true);
      const newPoints = (client.points || 0) + 50;
      const nextStamps = currentStamps >= 10 ? 1 : currentStamps + 1;
      await onUpdateClientPoints?.(client.id, newPoints, nextStamps);
      toast.success(
        `+50 pts y sello sumado a ${client.name}. Total: ${newPoints} pts (${nextStamps}/10 sellos)`
      );
    } catch {
      toast.error("Error al actualizar puntos");
    } finally {
      setIsAddingPoints(false);
    }
  };

  const handleRedeemReward = async (rewardTitle: string, pointsCost: number) => {
    if ((client.points || 0) < pointsCost) {
      toast.error(`Puntos insuficientes. Se requieren ${pointsCost} pts (disponible: ${client.points} pts).`);
      return;
    }
    try {
      const newPoints = client.points - pointsCost;
      await onUpdateClientPoints?.(client.id, newPoints, currentStamps);
      toast.success(`¡Canje de "${rewardTitle}" realizado con éxito para ${client.name}! Saldo restante: ${newPoints} pts.`);
    } catch {
      toast.error("Error al procesar el canje de recompensa");
    }
  };

  // Simulated appointment history for client
  const historyItems = [
    {
      id: "hist-1",
      date: "Ayer, 15:30",
      service: client.preferredStyle || "Mid Fade & Barba Ritual",
      barber: client.preferredBarberName || "Matías Gallegos",
      price: 110,
      status: "Completado",
    },
    {
      id: "hist-2",
      date: "Hace 16 días",
      service: "Corte de Autor & Lavado Spa",
      barber: client.preferredBarberName || "Matías Gallegos",
      price: 75,
      status: "Completado",
    },
    {
      id: "hist-3",
      date: "Hace 34 días",
      service: "Perfilado a Navaja & Toallas Calientes",
      barber: "Lucas Valenzuela",
      price: 55,
      status: "Completado",
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 z-50 animate-in fade-in duration-150 transition-opacity"
        onClick={onClose}
      />

      {/* Main Responsive Container: Bottom Sheet on Mobile & Centered Studio Modal on PC */}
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
                  src={
                    client.avatar ||
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                  }
                  alt={client.name}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-[#f3be65]/50 shadow-md"
                />
                {isGold && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#f3be65] text-[#432c00] flex items-center justify-center text-xs font-bold shadow-md">
                    ★
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-serif text-lg sm:text-2xl font-semibold text-[#e5e1e4] truncate">
                    {client.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                      isGold
                        ? "bg-[#f3be65]/20 text-[#f3be65] border-[#f3be65]/40"
                        : "bg-[#201f21] text-[#d3c4b2] border-[#4f4537]/30"
                    }`}
                  >
                    Nivel {client.tier}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#9c8f7e] mt-1 flex-wrap">
                  <span className="text-[#f3be65] font-mono font-semibold">
                    {client.points} pts acumulados
                  </span>
                  <span>•</span>
                  <span>{client.totalVisits} visitas registradas</span>
                  <span>•</span>
                  <span>Barbero: <strong className="text-[#e5e1e4]">{client.preferredBarberName || "No asignado"}</strong></span>
                </div>
              </div>
            </div>

            {/* Top Right Quick Actions & Close Button */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir WhatsApp directo"
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131315] hover:bg-[#25D366]/20 border border-[#4f4537]/30 text-[#25D366] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
              </a>

              <a
                href={`tel:${cleanPhone}`}
                title="Llamar al cliente"
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131315] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#e5e1e4] hover:text-[#f3be65] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
              </a>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => onEditClient?.(client)}
                  title="Editar ficha del cliente"
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131315] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#f3be65] transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131315] hover:bg-[#2a2a2c] border border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4] transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs Bar */}
          <div className="px-4 sm:px-6 py-2.5 bg-[#1b1b1d] border-b border-[#4f4537]/25 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("ficha")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "ficha"
                  ? "bg-[#201f21] text-[#f3be65] border border-[#4f4537]/40 shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">badge</span>
              <span>Ficha Técnica & Visagismo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("fidelidad")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "fidelidad"
                  ? "bg-[#201f21] text-[#f3be65] border border-[#4f4537]/40 shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">workspace_premium</span>
              <span>Tarjeta de Fidelidad & Puntos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("historial")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "historial"
                  ? "bg-[#201f21] text-[#f3be65] border border-[#4f4537]/40 shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">history</span>
              <span>Historial de Visitas</span>
            </button>
          </div>

          {/* Scrollable Modal Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 overscroll-contain transform-gpu will-change-scroll pb-10">
            {/* TAB 1: FICHA TÉCNICA CAPILAR & VISAGISMO */}
            {activeTab === "ficha" && (
              <div className="space-y-6">
                {/* 2-Column Responsive Layout on Desktop */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Left Column: Hair & Cutting Specifications */}
                  <div className="p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-4 shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
                        content_cut
                      </span>
                      <h4 className="font-serif text-base font-semibold text-[#e5e1e4]">
                        Especificaciones de Corte & Cabello
                      </h4>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                          Tipo de Cabello & Facciones
                        </span>
                        <div className="text-sm font-semibold text-[#e5e1e4]">
                          {client.hairType || "Cabello grueso, con remolino occipital"}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                          Estilo Habitual de Barbería
                        </span>
                        <div className="text-sm font-semibold text-[#f3be65]">
                          {client.preferredStyle || "Mid Skin Fade & Perfilado de Barba"}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                          Preferencia de Navaja / Cuchilla
                        </span>
                        <div className="text-sm font-semibold text-[#e5e1e4]">
                          {client.bladePreference || "Navaja Tradicional Japonesa"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Hospitalidad & Ritual de Confort */}
                  <div className="p-5 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-4 shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#ffb77b] text-[20px]">
                        local_bar
                      </span>
                      <h4 className="font-serif text-base font-semibold text-[#e5e1e4]">
                        Hospitalidad & Ritual de Confort
                      </h4>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                          Bebida de Cortesía Favorita
                        </span>
                        <div className="text-sm font-semibold text-[#ffb77b] flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px]">liquor</span>
                          <span>{client.beveragePreference || "Whisky Single Malt"}</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                          Notas Confidenciales del Barbero
                        </span>
                        <p className="text-xs text-[#d3c4b2] leading-relaxed">
                          {client.notes ||
                            "Cliente sumamente puntual. Prefiere toallas calientes aromatizadas con eucalipto y navaja a 45 grados."}
                        </p>
                      </div>

                      {/* Direct Booking CTA */}
                      <a
                        href={`/admin/agenda?clientId=${client.id}&clientName=${encodeURIComponent(
                          client.name
                        )}`}
                        className="w-full h-11 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs font-semibold shadow-md shadow-[#d4a24c]/20 hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                      >
                        <span className="material-symbols-outlined text-[18px]">calendar_add_on</span>
                        <span>Agendar Cita Directa para {client.name}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TARJETA DE FIDELIDAD DIGITAL & PUNTOS */}
            {activeTab === "fidelidad" && (
              <div className="space-y-6">
                {/* Luxury Digital Membership Card */}
                <div className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#2a2a2c] via-[#1b1b1d] to-[#131315] border border-[#f3be65]/40 shadow-2xl overflow-hidden max-w-xl mx-auto space-y-6">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-[#f3be65]/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-serif text-xl font-bold tracking-wider text-[#f3be65] uppercase block">
                        Galanor Atelier
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-[#9c8f7e]">
                        Tarjeta Digital de Miembro VIP
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-[32px] text-[#f3be65]">
                      contactless
                    </span>
                  </div>

                  <div className="space-y-1 py-2">
                    <span className="text-[11px] text-[#9c8f7e] uppercase tracking-wider block">
                      Titular del Club
                    </span>
                    <div className="font-serif text-2xl font-semibold text-[#e5e1e4]">
                      {client.name}
                    </div>
                    <span className="font-mono text-xs text-[#f3be65]">
                      ID: GA-{client.id.toUpperCase().replace(/[^A-Z0-9]/g, "") || "VIP"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#4f4537]/30">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                        Nivel de Membresía
                      </span>
                      <span className="font-serif font-bold text-sm text-[#f3be65]">
                        {client.tier} VIP
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                        Saldo Disponible
                      </span>
                      <span className="font-mono font-bold text-base text-emerald-400">
                        {client.points} pts
                      </span>
                    </div>
                  </div>
                </div>

                {/* 10-Stamp Loyalty Card Progress */}
                <div className="p-5 sm:p-6 rounded-2xl bg-[#201f21] border border-[#4f4537]/30 space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-serif text-base font-semibold text-[#e5e1e4]">
                        Tarjeta de Sellos Digital ({currentStamps} de 10 Sellos)
                      </h4>
                      <p className="text-xs text-[#9c8f7e]">
                        {remainingStamps > 0
                          ? `Faltan ${remainingStamps} visitas para su próximo Corte de Autor de cortesía (100% Gratis).`
                          : "¡Felicidades! Ha completado sus 10 sellos. Ya puede canjear su Corte de Cortesía."}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isAddingPoints}
                      onClick={handleAddVisitAndPoints}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs font-semibold shadow-md hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-1.5 self-start sm:self-center cursor-pointer shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]">add_circle</span>
                      <span>Sumar Visita (+50 pts & Sello)</span>
                    </button>
                  </div>

                  {/* 10 Visual Stamp Circles */}
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5 pt-2">
                    {Array.from({ length: 10 }).map((_, index) => {
                      const isStamped = index < currentStamps;
                      const isFreeGift = index === 9;

                      return (
                        <div
                          key={index}
                          className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all ${
                            isStamped
                              ? "bg-[#f3be65]/20 border-[#f3be65] text-[#f3be65] shadow-md shadow-[#f3be65]/10 scale-[1.02]"
                              : isFreeGift
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                              : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] opacity-60"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {isFreeGift ? "redeem" : isStamped ? "content_cut" : "circle"}
                          </span>
                          <span className="text-[9px] font-mono font-bold mt-0.5">
                            {isFreeGift ? "GRATIS" : index + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Instant Redeemable Rewards for this Client */}
                <div className="space-y-3">
                  <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                    Canjear Beneficios con Puntos ({client.points} pts Disponibles)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { title: "Corte de Autor Gratis", cost: 500, desc: "Corte completo + lavado spa" },
                      { title: "Perfilado de Barba Ritual", cost: 200, desc: "Toalla caliente + navaja" },
                      { title: "Tratamiento Capilar / Ozono", cost: 350, desc: "Nutrición de cuero cabelludo" },
                      { title: "Pomada Mate Premium", cost: 150, desc: "100g lata BarberOS" },
                    ].map((reward, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#e5e1e4]">{reward.title}</div>
                          <span className="text-[11px] text-[#9c8f7e]">{reward.desc}</span>
                        </div>
                        <button
                          type="button"
                          disabled={client.points < reward.cost}
                          onClick={() => handleRedeemReward(reward.title, reward.cost)}
                          className={`px-3 py-1.5 rounded-lg font-semibold text-xs border transition-all ${
                            client.points >= reward.cost
                              ? "bg-[#131315] hover:bg-[#2a2a2c] text-[#f3be65] border-[#f3be65]/40 cursor-pointer shadow-sm"
                              : "bg-[#131315]/50 text-[#9c8f7e] border-[#4f4537]/20 opacity-50 cursor-not-allowed"
                          }`}
                        >
                          Canjear ({reward.cost} pts)
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: HISTORIAL DE VISITAS */}
            {activeTab === "historial" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-semibold block">
                    Historial de Citas Pasadas
                  </span>
                  <span className="text-xs text-[#d3c4b2]">
                    Total acumulado: {client.totalVisits} visitas
                  </span>
                </div>

                <div className="space-y-2.5">
                  {historyItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-between gap-4 text-xs hover:border-[#f3be65]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-center text-[#f3be65]">
                          <span className="material-symbols-outlined text-[18px]">
                            event_available
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-[#e5e1e4] text-sm">
                            {item.service}
                          </div>
                          <div className="text-[11px] text-[#9c8f7e]">
                            {item.date} • Barbero: <strong className="text-[#d3c4b2]">{item.barber}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-serif font-bold text-sm text-[#f3be65]">
                          Bs. {item.price},00
                        </div>
                        <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10">
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
