"use client";

import React from "react";
import Link from "next/link";
import { Barber, Appointment } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import BarberTimeline from "@/components/admin/BarberTimeline";

interface DashboardMetricsProps {
  barbers: Barber[];
  appointments: Appointment[];
}

export default function DashboardMetrics({
  barbers,
  appointments,
}: DashboardMetricsProps) {
  // Calculations for Today
  const completedAppointments = appointments.filter((a) => a.status === "completed");
  const pendingAppointments = appointments.filter(
    (a) => a.status === "confirmed" || a.status === "pending"
  );

  const completedRevenue = completedAppointments.reduce(
    (sum, a) => sum + (Number(a.price) || 0),
    0
  );
  const pendingRevenue = pendingAppointments.reduce(
    (sum, a) => sum + (Number(a.price) || 0),
    0
  );
  const projectedRevenue = completedRevenue + pendingRevenue;

  const averageTicket =
    completedAppointments.length > 0
      ? Math.round(completedRevenue / completedAppointments.length)
      : appointments.length > 0
      ? Math.round(projectedRevenue / appointments.length)
      : 0;

  // Estimated payment methods distribution (Bolivia context)
  const qrRevenue = Math.round(completedRevenue * 0.65);
  const cashRevenue = completedRevenue - qrRevenue;

  // Barber commissions breakdown
  const barberPerformance = barbers.map((barber) => {
    const bCompleted = appointments.filter(
      (a) => a.barberId === barber.id && a.status === "completed"
    );
    const bPending = appointments.filter(
      (a) => a.barberId === barber.id && (a.status === "confirmed" || a.status === "pending")
    );

    const bCompletedRev = bCompleted.reduce(
      (sum, a) => sum + (Number(a.price) || 0),
      0
    );
    const bProjectedRev =
      bCompletedRev +
      bPending.reduce((sum, a) => sum + (Number(a.price) || 0), 0);

    const commissionRate = barber.commissionRate || 50;
    const earnedCommission = Math.round((bCompletedRev * commissionRate) / 100);
    const projectedCommission = Math.round((bProjectedRev * commissionRate) / 100);
    const salonShare = bCompletedRev - earnedCommission;

    return {
      ...barber,
      completedCount: bCompleted.length,
      pendingCount: bPending.length,
      completedRev: bCompletedRev,
      projectedRev: bProjectedRev,
      commissionRate,
      earnedCommission,
      projectedCommission,
      salonShare,
    };
  });

  // Services Mix Breakdown
  const serviceStatsMap: Record<
    string,
    { name: string; count: number; revenue: number }
  > = {};

  appointments.forEach((apt) => {
    const sName = apt.serviceName || "Corte Estándar";
    if (!serviceStatsMap[sName]) {
      serviceStatsMap[sName] = { name: sName, count: 0, revenue: 0 };
    }
    serviceStatsMap[sName].count += 1;
    serviceStatsMap[sName].revenue += Number(apt.price) || 0;
  });

  const servicesBreakdown = Object.values(serviceStatsMap).sort(
    (a, b) => b.revenue - a.revenue
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* SECTION 1: Financial Balance & Cash Register Projection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Facturado en Caja */}
        <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
              Facturado en Caja
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#22c55e] shadow-[0_0_12px_rgba(34,197,94,0.15)]">
              <span className="material-symbols-outlined text-[19px]">point_of_sale</span>
            </div>
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#e5e1e4] tracking-tight">
            {formatPrice(completedRevenue)}
          </div>
          <p className="text-[11px] text-[#22c55e] mt-2 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
            {completedAppointments.length} servicios cobrados hoy
          </p>
        </div>

        {/* Card 2: Cierre Proyectado */}
        <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
              Cierre Proyectado
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#f3be65] shadow-[0_0_12px_rgba(243,190,101,0.15)]">
              <span className="material-symbols-outlined text-[19px]">trending_up</span>
            </div>
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#f3be65] tracking-tight">
            {formatPrice(projectedRevenue)}
          </div>
          <p className="text-[11px] text-[#9c8f7e] mt-2 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#f3be65]"></span>
            {pendingAppointments.length} turnos por liquidar ({formatPrice(pendingRevenue)})
          </p>
        </div>

        {/* Card 3: Ticket Promedio */}
        <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
              Ticket Promedio
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#ffb77b] shadow-[0_0_12px_rgba(255,183,123,0.15)]">
              <span className="material-symbols-outlined text-[19px]">receipt_long</span>
            </div>
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#e5e1e4] tracking-tight">
            {formatPrice(averageTicket)}
          </div>
          <p className="text-[11px] text-[#9c8f7e] mt-2 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#ffb77b]"></span>
            Gasto medio por cliente atendido
          </p>
        </div>

        {/* Card 4: Desglose Métodos de Pago */}
        <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
              Medios de Pago
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#22c55e]">
              <span className="material-symbols-outlined text-[19px]">qr_code_2</span>
            </div>
          </div>
          <div className="space-y-1 mt-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#9c8f7e] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span>
                QR Simple:
              </span>
              <span className="font-semibold text-[#e5e1e4] font-mono">{formatPrice(qrRevenue)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9c8f7e] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#f3be65]"></span>
                Efectivo:
              </span>
              <span className="font-semibold text-[#e5e1e4] font-mono">{formatPrice(cashRevenue)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: 24h & Workday Timeline Grid (The polished user idea) */}
      <BarberTimeline barbers={barbers} appointments={appointments} />

      {/* SECTION 3 & 4: Barber Commissions + Services Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 3: Barber Performance & Commissions Table */}
        <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#4f4537]/20">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
                badge
              </span>
              <h3 className="font-display text-base font-semibold text-[#e5e1e4]">
                Rendimiento & Comisiones de Hoy
              </h3>
            </div>
            <span className="text-xs text-[#9c8f7e]">Comisión estimada: 50%</span>
          </div>

          <div className="divide-y divide-[#4f4537]/20">
            {barberPerformance.map((bp) => (
              <div
                key={bp.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#201f21]/40 px-2 rounded-xl transition-colors"
              >
                {/* Barber Info */}
                <div className="flex items-center gap-3">
                  <img
                    src={bp.avatar}
                    alt={bp.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#4f4537]/40"
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-[#e5e1e4]">{bp.name}</h4>
                    <div className="text-xs text-[#9c8f7e] flex items-center gap-2 mt-0.5">
                      <span className="text-[#22c55e] font-medium">
                        {bp.completedCount} completado{bp.completedCount === 1 ? "" : "s"}
                      </span>
                      <span>•</span>
                      <span className="text-[#f59e0b]">
                        {bp.pendingCount} en espera
                      </span>
                    </div>
                  </div>
                </div>

                {/* Revenue and Commission Breakdown */}
                <div className="flex items-center justify-between sm:justify-end gap-4 text-xs">
                  <div className="text-right">
                    <span className="text-[10px] uppercase text-[#9c8f7e] block">
                      Facturado
                    </span>
                    <span className="font-bold text-[#e5e1e4] font-mono text-sm">
                      {formatPrice(bp.completedRev)}
                    </span>
                  </div>

                  <div className="text-right pl-3 border-l border-[#4f4537]/25">
                    <span className="text-[10px] uppercase text-[#f3be65] font-semibold block">
                      Comisión ({bp.commissionRate}%)
                    </span>
                    <span className="font-bold text-[#f3be65] font-mono text-sm">
                      {formatPrice(bp.earnedCommission)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Module 4: Services Mix of the Day */}
        <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#4f4537]/20">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ffb77b] text-[20px]">
                pie_chart
              </span>
              <h3 className="font-display text-base font-semibold text-[#e5e1e4]">
                Servicios Más Solicitados Hoy
              </h3>
            </div>
            <span className="text-xs text-[#9c8f7e]">Mix de Servicios</span>
          </div>

          {servicesBreakdown.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#9c8f7e] italic">
              No hay servicios registrados en la jornada de hoy.
            </div>
          ) : (
            <div className="space-y-4 pt-1">
              {servicesBreakdown.map((s, idx) => {
                const percentage =
                  projectedRevenue > 0
                    ? Math.round((s.revenue / projectedRevenue) * 100)
                    : 0;

                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-lg bg-[#201f21] flex items-center justify-center font-bold text-[10px] text-[#f3be65] border border-[#4f4537]/30">
                          #{idx + 1}
                        </span>
                        <span className="font-medium text-[#e5e1e4]">{s.name}</span>
                        <span className="text-[#9c8f7e] text-[11px]">({s.count} pedidos)</span>
                      </div>
                      <div className="font-semibold text-[#f3be65] font-mono">
                        {formatPrice(s.revenue)} ({percentage}%)
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-[#201f21] h-2 rounded-full overflow-hidden border border-[#4f4537]/20">
                      <div
                        className="bg-gradient-to-r from-[#d4a24c] to-[#f3be65] h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-[#4f4537]/20 text-right">
            <Link
              href="/admin/reportes"
              className="text-xs text-[#f3be65] hover:text-[#ffb77b] hover:underline inline-flex items-center gap-1 font-semibold"
            >
              <span>Ver análisis histórico completo</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
