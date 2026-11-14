"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Barber, Client, Service } from "@/types/models";
import { BarberRevenueShare } from "./reportesTypes";
import { formatPrice } from "@/lib/utils";

interface ReportesEmployeeViewProps {
  barbers: Barber[];
  barberShares: BarberRevenueShare[];
  services: Service[];
  clients: Client[];
  onOpenSettlementReceipt?: (barber: Barber, stats: { totalServices: number; totalGross: number; commissionTotal: number }) => void;
}

export const ReportesEmployeeView: React.FC<ReportesEmployeeViewProps> = ({
  barbers,
  barberShares,
  services,
  clients,
  onOpenSettlementReceipt,
}) => {
  const [selectedBarberId, setSelectedBarberId] = useState<string>(
    barbers[0]?.id || ""
  );
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});

  const selectedBarber = barbers.find((b) => b.id === selectedBarberId) || barbers[0];
  const selectedShare = barberShares.find((s) => s.barberId === selectedBarber?.id);

  if (!selectedBarber) {
    return (
      <div className="p-12 text-center text-[#9c8f7e] rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30">
        No hay colaboradores registrados para auditar.
      </div>
    );
  }

  // Filter clients who prefer this barber
  const barberClients = clients.filter(
    (c) => c.preferredBarberId === selectedBarber.id || c.preferredBarberName === selectedBarber.name
  );

  const grossTotal = selectedShare?.totalRevenue || 0;
  const commissionRate = selectedBarber.commissionRate || 50;
  const commissionPayable = selectedShare?.commissionPayable || Math.round(grossTotal * (commissionRate / 100));

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Top Banner & Selector Description */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">badge</span>
            Rendimiento Individual
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#e5e1e4] mt-0.5">
            Desempeño y Métricas por Especialista
          </h3>
        </div>
        <p className="text-xs text-[#9c8f7e]">
          Selecciona un profesional para desglosar facturación, comisiones y clientes habituales.
        </p>
      </div>

      {/* Barber Selector Chips Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {barbers.map((barber) => {
          const isSelected = barber.id === selectedBarber.id;
          const share = barberShares.find((s) => s.barberId === barber.id);

          return (
            <button
              key={barber.id}
              type="button"
              onClick={() => setSelectedBarberId(barber.id)}
              className={`p-3 rounded-2xl flex items-center gap-3 text-left transition-all cursor-pointer border ${
                isSelected
                  ? "bg-[#201f21] border-[#f3be65] shadow-[0_0_16px_rgba(212,162,76,0.25)]"
                  : "bg-[#1b1b1d] border-[#4f4537]/30 hover:bg-[#201f21]"
              }`}
            >
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#353437] shrink-0 border border-[#f3be65]/30">
                {barber.avatar && !avatarErrors[barber.id] ? (
                  <Image
                    src={barber.avatar}
                    alt={barber.name}
                    fill
                    sizes="40px"
                    className="object-cover"
                    onError={() =>
                      setAvatarErrors((prev) => ({ ...prev, [barber.id]: true }))
                    }
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-xs text-[#f3be65]">
                    {barber.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#22c55e] ring-2 ring-[#131315]" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="font-semibold text-xs sm:text-sm text-[#e5e1e4] truncate block">
                  {barber.name}
                </span>
                <span className="text-[11px] text-[#f3be65] truncate block">
                  {barber.chairName || "Silla 01"}
                </span>
              </div>

              {isSelected && (
                <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
                  check_circle
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Barber Dossier & Performance Bento */}
      <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 flex flex-col gap-6 shadow-sm">
        {/* Barber Header with Avatar, Rating & Settlement CTA */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-[#4f4537]/20 gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#201f21] border border-[#f3be65]/40 shadow-[0_0_16px_rgba(212,162,76,0.25)] shrink-0">
              {selectedBarber.avatar && !avatarErrors[selectedBarber.id] ? (
                <Image
                  src={selectedBarber.avatar}
                  alt={selectedBarber.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-lg text-[#f3be65]">
                  {selectedBarber.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#e5e1e4]">
                  {selectedBarber.name}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-[#f3be65]/15 text-[#f3be65] text-[10px] font-bold border border-[#f3be65]/30">
                  {selectedBarber.role?.split("&")[0].trim() || "Especialista"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#9c8f7e] mt-1">
                <span className="flex items-center gap-1 text-[#f3be65]">
                  <span className="material-symbols-outlined text-[15px]">star</span>
                  {selectedBarber.rating || 4.9} ({selectedBarber.reviewCount || 120} valoraciones)
                </span>
                <span>•</span>
                <span className="text-[#d3c4b2]">{selectedBarber.chairName || "Silla 01"}</span>
                <span>•</span>
                <span className="text-[#ffb77b] font-medium">Comisión pactada: {commissionRate}%</span>
              </div>
            </div>
          </div>

          {/* Action Button: Generar Recibo de Liquidación */}
          {onOpenSettlementReceipt && (
            <button
              type="button"
              onClick={() =>
                onOpenSettlementReceipt(selectedBarber, {
                  totalServices: selectedShare?.appointmentsCount || 0,
                  totalGross: grossTotal,
                  commissionTotal: commissionPayable,
                })
              }
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-[#f3be65] border border-[#f3be65]/40 hover:border-[#f3be65] text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer self-start lg:self-auto"
            >
              <span className="material-symbols-outlined text-[18px]">receipt</span>
              <span>Generar Comprobante de Liquidación</span>
            </button>
          )}
        </div>

        {/* 4 Mini KPIs for this Barber */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Facturado */}
          <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex flex-col justify-between">
            <span className="text-[11px] text-[#9c8f7e] uppercase tracking-wide">
              Facturación Bruta
            </span>
            <div className="mt-2 font-display text-xl sm:text-2xl font-bold font-mono text-[#e5e1e4]">
              {formatPrice(grossTotal)}
            </div>
            <span className="text-[10px] text-[#22c55e] mt-0.5">
              Generado por sus servicios
            </span>
          </div>

          {/* Comisión estimada */}
          <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex flex-col justify-between">
            <span className="text-[11px] text-[#9c8f7e] uppercase tracking-wide">
              Comisión a Pagar
            </span>
            <div className="mt-2 font-display text-xl sm:text-2xl font-bold font-mono text-[#f3be65]">
              {formatPrice(commissionPayable)}
            </div>
            <span className="text-[10px] text-[#ffb77b] mt-0.5">
              Al {commissionRate}% acordado
            </span>
          </div>

          {/* Citas completadas */}
          <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex flex-col justify-between">
            <span className="text-[11px] text-[#9c8f7e] uppercase tracking-wide">
              Turnos Atendidos
            </span>
            <div className="mt-2 font-display text-xl sm:text-2xl font-bold font-mono text-[#60a5fa]">
              {selectedShare?.appointmentsCount || 0}
            </div>
            <span className="text-[10px] text-[#9c8f7e] mt-0.5">
              ~45 min promedio por corte
            </span>
          </div>

          {/* Retención de sus clientes */}
          <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex flex-col justify-between">
            <span className="text-[11px] text-[#9c8f7e] uppercase tracking-wide">
              Índice de Retención
            </span>
            <div className="mt-2 font-display text-xl sm:text-2xl font-bold font-mono text-[#22c55e]">
              {selectedShare?.retentionRate || 85}%
            </div>
            <span className="text-[10px] text-[#22c55e] mt-0.5">
              Clientes que repiten con él
            </span>
          </div>
        </div>

        {/* 2-Column Bento: Servicios Realizados + Clientes Habituales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Box 1: Catálogo de Servicios Atendidos */}
          <div className="p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#4f4537]/20">
              <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                  content_cut
                </span>
                Servicios del Especialista
              </span>
              <span className="text-xs text-[#f3be65] font-mono">
                {selectedBarber.specialties?.join(" • ") || "Visagismo • Barba"}
              </span>
            </div>

            <div className="space-y-2.5">
              {services.slice(0, 4).map((serv) => (
                <div
                  key={serv.id}
                  className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#e5e1e4] block">
                      {serv.name}
                    </span>
                    <span className="text-[10px] text-[#9c8f7e]">
                      Duración: {serv.durationMinutes} min
                    </span>
                  </div>
                  <span className="font-mono font-bold text-[#f3be65]">
                    {formatPrice(serv.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Box 2: Clientes Frecuentes / VIP que prefieren este barbero */}
          <div className="p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[#4f4537]/20">
                <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] text-[#f3be65]">
                    loyalty
                  </span>
                  Clientes Habituales Asignados
                </span>
                <span className="text-xs text-[#9c8f7e]">
                  {barberClients.length} fidelizados
                </span>
              </div>

              <div className="space-y-2 pt-1">
                {barberClients.length === 0 ? (
                  <p className="text-xs text-[#9c8f7e] py-4 text-center">
                    Los clientes nuevos pueden ser asignados a este barbero en /admin/clientes.
                  </p>
                ) : (
                  barberClients.slice(0, 3).map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#353437] text-[#f3be65] font-bold text-xs flex items-center justify-center shrink-0">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#e5e1e4] truncate">
                              {c.name}
                            </span>
                            {c.isVip && (
                              <span className="text-[9px] px-1 py-0.2 rounded bg-[#f3be65]/15 text-[#f3be65] font-bold">
                                VIP
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[#9c8f7e] truncate block">
                            {c.loyaltyStamps || 0}/10 sellos • {c.preferredStyle || "Fade"}
                          </span>
                        </div>
                      </div>

                      <span className="font-mono text-[11px] text-[#22c55e]">
                        {c.totalVisits || 1} visitas
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Link to Clientes */}
            <Link
              href="/admin/clientes"
              className="mt-3 w-full py-2 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-center text-xs text-[#f3be65] font-semibold border border-[#4f4537]/25 flex items-center justify-center gap-1 transition-all"
            >
              <span>Ver todos los clientes en Clientes & Fidelidad</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
