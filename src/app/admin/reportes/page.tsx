"use client";

import React, { useState, useEffect } from "react";
import { Appointment, Barber, Service } from "@/types/models";
import { formatPrice } from "@/lib/utils";

export default function AdminReportesPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [a, b, s] = await Promise.all([
          fetch("/api/appointments").then((r) => r.json()),
          fetch("/api/barbers").then((r) => r.json()),
          fetch("/api/services").then((r) => r.json()),
        ]);
        if (Array.isArray(a)) setAppointments(a);
        if (Array.isArray(b)) setBarbers(b);
        if (Array.isArray(s)) setServices(s);
      } catch (err) {
        console.error("Error loading reports data:", err);
      }
    }
    loadData();
  }, []);

  const totalRevenue = appointments
    .filter((a) => a.status === "completed" || a.status === "confirmed")
    .reduce((sum, a) => sum + a.price, 0);

  const averageTicket =
    appointments.length > 0 ? Math.round(totalRevenue / appointments.length) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
            Finanzas & Rendimiento
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] mt-1">
            Reportes Operativos & Métricas
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs font-semibold text-[#e5e1e4] hover:bg-[#2a2a2c] transition-colors">
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs uppercase tracking-wider text-[#9c8f7e]">Total Facturado</span>
          <div className="font-display text-3xl font-bold text-[#e5e1e4] mt-1.5">
            {formatPrice(totalRevenue)}
          </div>
          <span className="text-[11px] text-[#22c55e] mt-1 block">Período en curso</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs uppercase tracking-wider text-[#9c8f7e]">Ticket Promedio</span>
          <div className="font-display text-3xl font-bold text-[#f3be65] mt-1.5">
            {formatPrice(averageTicket)}
          </div>
          <span className="text-[11px] text-[#9c8f7e] mt-1 block">Por cliente atendido</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs uppercase tracking-wider text-[#9c8f7e]">Servicios Realizados</span>
          <div className="font-display text-3xl font-bold text-[#ffb77b] mt-1.5">
            {appointments.length}
          </div>
          <span className="text-[11px] text-[#22c55e] mt-1 block">100% de asistencia</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs uppercase tracking-wider text-[#9c8f7e]">Retención General</span>
          <div className="font-display text-3xl font-bold text-[#e5e1e4] mt-1.5">
            82%
          </div>
          <span className="text-[11px] text-[#f3be65] mt-1 block">Clientes recurrentes</span>
        </div>
      </div>

      {/* Breakdown Section: Barber Revenue + Services Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Barber Performance */}
        <div className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-4">
          <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
            <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
              Rendimiento por Barbero
            </h3>
            <span className="text-xs text-[#9c8f7e]">Comisiones 50%</span>
          </div>

          <div className="space-y-4">
            {barbers.map((barber) => {
              const barberApts = appointments.filter((a) => a.barberId === barber.id);
              const barberTotal = barberApts.reduce((sum, a) => sum + a.price, 0);
              const commission = Math.round(barberTotal * ((barber.commissionRate || 50) / 100));

              return (
                <div key={barber.id} className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={barber.avatar}
                        alt={barber.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div>
                        <span className="font-semibold text-sm text-[#e5e1e4] block">
                          {barber.name}
                        </span>
                        <span className="text-xs text-[#9c8f7e]">{barberApts.length} turnos</span>
                      </div>
                    </div>
                    <span className="font-bold text-[#f3be65] text-sm">
                      {formatPrice(barberTotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#9c8f7e] pt-2 border-t border-[#4f4537]/10">
                    <span>Comisión estimada a pagar:</span>
                    <span className="text-[#ffb77b] font-medium">{formatPrice(commission)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Services Demand */}
        <div className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-4">
          <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
            <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
              Servicios Más Populares
            </h3>
            <span className="text-xs text-[#9c8f7e]">Demanda</span>
          </div>

          <div className="space-y-3">
            {services.map((serv) => {
              const count = appointments.filter((a) => a.serviceId === serv.id).length;
              const percent = appointments.length > 0 ? Math.round((count / appointments.length) * 100) : 0;

              return (
                <div key={serv.id} className="p-3.5 rounded-xl bg-[#201f21] border border-[#4f4537]/20">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[#e5e1e4]">{serv.name}</span>
                    <span className="text-[#f3be65] font-semibold">{formatPrice(serv.price)}</span>
                  </div>
                  <div className="mt-2 w-full bg-[#131315] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#d4a24c] to-[#ffb77b] h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.max(percent, 10)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[#9c8f7e] mt-1.5">
                    <span>{count} solicitudes</span>
                    <span>{percent}% del total</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

