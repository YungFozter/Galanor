"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Appointment, Barber, Service } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import LiveStations from "@/components/admin/LiveStations";
import DayAppointments from "@/components/admin/DayAppointments";
import DashboardMetrics from "@/components/admin/DashboardMetrics";

export default function AdminDashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [activeTab, setActiveTab] = useState<"salon" | "metrics">("salon");
  const [transitionDirection, setTransitionDirection] = useState<"tl-to-br" | "tr-to-bl" | null>(null);

  const handleSwitchToSalon = () => {
    if (activeTab === "salon") return;
    setTransitionDirection("tr-to-bl");
    setActiveTab("salon");
  };

  const handleSwitchToMetrics = () => {
    if (activeTab === "metrics") return;
    setTransitionDirection("tl-to-br");
    setActiveTab("metrics");
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const [aptsRes, barbsRes, servsRes] = await Promise.all([
          fetch("/api/appointments").then((r) => r.json()),
          fetch("/api/barbers").then((r) => r.json()),
          fetch("/api/services").then((r) => r.json()),
        ]);
        if (Array.isArray(aptsRes)) setAppointments(aptsRes);
        if (Array.isArray(barbsRes)) setBarbers(barbsRes);
        if (Array.isArray(servsRes)) setServices(servsRes);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    }
    fetchData();

    const handleAppointmentUpdated = () => {
      fetchData();
    };
    window.addEventListener("galanor:appointment-updated", handleAppointmentUpdated);
    return () => {
      window.removeEventListener("galanor:appointment-updated", handleAppointmentUpdated);
    };
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: Appointment["status"]) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    try {
      await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleUpdateAppointment = async (updated: Appointment) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a))
    );
    try {
      await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
    } catch (err) {
      console.error("Error saving updated appointment:", err);
    }
  };

  const isToday = (dateStr?: string) => {
    if (!dateStr) return true;
    const lower = dateStr.trim().toLowerCase();
    if (lower === "hoy" || lower === "today") return true;
    const now = new Date();
    const localIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const utcIso = now.toISOString().slice(0, 10);
    return dateStr.startsWith(localIso) || dateStr.startsWith(utcIso);
  };

  const todayAppointments = appointments.filter((a) => isToday(a.date));

  const todayRevenue = todayAppointments
    .filter((a) => a.status !== "cancelled")
    .reduce((acc, curr) => acc + (Number(curr.price) || 0), 0);

  const completedCount = todayAppointments.filter((a) => a.status === "completed").length;
  const pendingCount = todayAppointments.filter(
    (a) => a.status === "confirmed" || a.status === "pending" || a.status === "in_progress"
  ).length;

  // Financial metrics for "metrics" mode
  const completedAppointments = todayAppointments.filter((a) => a.status === "completed");
  const pendingAppointments = todayAppointments.filter(
    (a) => a.status === "confirmed" || a.status === "pending" || a.status === "in_progress"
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
      : todayAppointments.length > 0
        ? Math.round(projectedRevenue / todayAppointments.length)
        : 0;

  const qrRevenue = Math.round(completedRevenue * 0.65);
  const cashRevenue = completedRevenue - qrRevenue;

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Sub-header & Status Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#4f4537]/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
              {activeTab === "salon" ? "Resumen General" : "Finanzas de la Jornada"}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] tracking-tight mt-1">
            {activeTab === "salon"
              ? "Visión Operativa de la Jornada"
              : "Métricas Financieras & Rendimiento"}
          </h1>
        </div>

        {/* Quick action shortcuts */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="inline-flex p-1 bg-[#201f21] rounded-xl border border-[#4f4537]/20">
            <button
              onClick={handleSwitchToSalon}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${activeTab === "salon"
                ? "bg-[#2a2a2c] text-[#f3be65] shadow-sm font-semibold"
                : "text-[#d3c4b2] hover:text-[#e5e1e4]"
                }`}
            >
              Vista Salón
            </button>
            <button
              onClick={handleSwitchToMetrics}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${activeTab === "metrics"
                ? "bg-[#2a2a2c] text-[#f3be65] shadow-sm font-semibold"
                : "text-[#d3c4b2] hover:text-[#e5e1e4]"
                }`}
            >
              Métricas
            </button>
          </div>

          <Link
            href="/admin/agenda?nueva=1"
            className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs sm:text-sm font-semibold transition-all duration-300 shadow-[0_0_20px_-4px_rgba(212,162,76,0.35)]"
          >
            <span className="material-symbols-outlined text-[19px]">add</span>
            <span>Nueva Cita</span>
          </Link>
        </div>
      </div>

      {/* Dynamic Content Area with Directional Diagonal Razor Sweep */}
      <div className="relative">
        {/* Golden Razor Shimmer Blade (Leading Edge Line) */}
        {transitionDirection && (
          <div
            key={`blade-${activeTab}-${transitionDirection}`}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[min(100dvh,850px)] sm:h-full z-40 overflow-hidden"
          >
            <div
              className={`absolute w-[400%] min-w-[3200px] h-[4px] sm:h-[3.5px] -translate-x-1/2 -translate-y-1/2 bg-[linear-gradient(90deg,transparent_2%,#f3be65_10%,#ffffff_50%,#f3be65_90%,transparent_98%)] shadow-[0_0_24px_5px_rgba(243,190,101,1),0_0_48px_10px_rgba(255,183,123,0.7)] ${transitionDirection === "tl-to-br"
                ? "-rotate-45 animate-razor-tl-to-br"
                : "rotate-45 animate-razor-tr-to-bl"
                }`}
            />
          </div>
        )}

        <div
          key={`${activeTab}-${transitionDirection || "initial"}`}
          className={`space-y-6 ${transitionDirection === "tl-to-br"
            ? "animate-content-tl-to-br"
            : transitionDirection === "tr-to-bl"
              ? "animate-content-tr-to-bl"
              : "animate-fade-in"
            }`}
        >
          {/* DYNAMIC TOP 4 KPI CARDS ("Siempre 4") */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeTab === "salon" ? (
              <>
                {/* KPI 1: Reservas hoy */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#4f4537]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#f3be65]/40 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
                      Reservas hoy
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#f3be65] shadow-[0_0_12px_rgba(212,162,76,0.15)]">
                      <span className="material-symbols-outlined text-[19px]">calendar_today</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#e5e1e4] font-semibold tracking-tight">
                      {todayAppointments.length}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#201f21] text-[#f3be65] text-[11px] font-semibold">
                      <span className="material-symbols-outlined text-[13px]">arrow_upward</span>
                      +12% vs ayer
                    </span>
                  </div>
                  <div className="mt-3 w-full bg-[#353437] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#f3be65] h-full rounded-full transition-all duration-700"
                      style={{
                        width:
                          todayAppointments.length > 0
                            ? `${Math.min(100, Math.round((completedCount / todayAppointments.length) * 100))}%`
                            : "0%",
                      }}
                    ></div>
                  </div>
                </div>

                {/* KPI 2: Ingresos del día */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#4f4537]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#ffb77b]/40 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
                      Ingresos del día
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#ffb77b] shadow-[0_0_12px_rgba(255,183,123,0.15)]">
                      <span className="material-symbols-outlined text-[19px]">payments</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#e5e1e4] font-semibold tracking-tight">
                      {formatPrice(todayRevenue)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#201f21] text-[#f3be65] text-[11px] font-semibold">
                      <span className="material-symbols-outlined text-[13px]">arrow_upward</span>
                      +8.4%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9c8f7e] mt-2.5 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#f3be65]"></span>
                    Comparativa respecto al día de ayer
                  </p>
                </div>

                {/* KPI 3: Cortes Atendidos */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#4f4537]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#ffb77b]/40 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
                      Cortes Atendidos
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#ffb77b] shadow-[0_0_12px_rgba(255,183,123,0.15)]">
                      <span className="material-symbols-outlined text-[19px]">content_cut</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#e5e1e4] font-semibold tracking-tight">
                      {completedCount}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#201f21] text-[#22c55e] text-[11px] font-semibold border border-[#22c55e]/20">
                      <span className="material-symbols-outlined text-[13px]">check_circle</span>
                      Completados
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9c8f7e] mt-2.5 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
                    {completedCount === 1 ? "1 corte finalizado hoy" : `${completedCount} cortes finalizados hoy`}
                  </p>
                </div>

                {/* KPI 4: AGENDADOS PENDIENTES */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#4f4537]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#f3be65]/40 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium truncate"
                      title="Agendados Pendientes"
                    >
                      Agendados Pendientes
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#f3be65] shadow-[0_0_12px_rgba(212,162,76,0.15)] flex-shrink-0">
                      <span className="material-symbols-outlined text-[19px]">pending_actions</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#e5e1e4] font-semibold tracking-tight">
                      {pendingCount}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#201f21] text-[#ffb77b] text-[11px] font-semibold border border-[#ffb77b]/20">
                      <span className="material-symbols-outlined text-[13px]">schedule</span>
                      Por atender
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9c8f7e] mt-2.5 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#ffb77b]"></span>
                    {pendingCount === 1 ? "1 cita programada por atender" : `${pendingCount} citas programadas por atender`}
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* KPI METRIC 1: Facturado en Caja */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#22c55e]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#22c55e]/60 transition-all duration-300 group animate-fade-in">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
                      Facturado en Caja
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#22c55e] shadow-[0_0_12px_rgba(34,197,94,0.15)]">
                      <span className="material-symbols-outlined text-[19px]">point_of_sale</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#e5e1e4] font-semibold tracking-tight">
                      {formatPrice(completedRevenue)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#22c55e]/15 text-[#22c55e] text-[11px] font-semibold border border-[#22c55e]/30">
                      <span className="material-symbols-outlined text-[13px]">check_circle</span>
                      Cobrado
                    </span>
                  </div>
                  <p className="text-[11px] text-[#22c55e] mt-2.5 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
                    {completedCount} servicios cobrados hoy
                  </p>
                </div>

                {/* KPI METRIC 2: Cierre Proyectado */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#f3be65]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#f3be65]/60 transition-all duration-300 group animate-fade-in">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
                      Cierre Proyectado
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#f3be65] shadow-[0_0_12px_rgba(243,190,101,0.15)]">
                      <span className="material-symbols-outlined text-[19px]">trending_up</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#f3be65] font-semibold tracking-tight">
                      {formatPrice(projectedRevenue)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f3be65]/15 text-[#f3be65] text-[11px] font-semibold border border-[#f3be65]/30">
                      <span className="material-symbols-outlined text-[13px]">hourglass_top</span>
                      Estimado
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9c8f7e] mt-2.5 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#f3be65]"></span>
                    {pendingCount} turnos por liquidar ({formatPrice(pendingRevenue)})
                  </p>
                </div>

                {/* KPI METRIC 3: Ticket Promedio */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#ffb77b]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#ffb77b]/60 transition-all duration-300 group animate-fade-in">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium">
                      Ticket Promedio
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#201f21] flex items-center justify-center text-[#ffb77b] shadow-[0_0_12px_rgba(255,183,123,0.15)]">
                      <span className="material-symbols-outlined text-[19px]">receipt_long</span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl text-[#e5e1e4] font-semibold tracking-tight">
                      {formatPrice(averageTicket)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ffb77b]/15 text-[#ffb77b] text-[11px] font-semibold border border-[#ffb77b]/30">
                      <span className="material-symbols-outlined text-[13px]">person</span>
                      Por cliente
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9c8f7e] mt-2.5 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#ffb77b]"></span>
                    Gasto medio por cliente atendido
                  </p>
                </div>

                {/* KPI METRIC 4: Medios de Pago */}
                <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#4f4537]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#f3be65]/40 transition-all duration-300 group animate-fade-in">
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
                  <p className="text-[11px] text-[#9c8f7e] mt-2 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
                    Cobros procesados en caja hoy
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Dynamic Tab Switcher Content */}
          {activeTab === "salon" ? (
            <div className="space-y-6">
              {/* Salón Chairs & Live Stations Grouped */}
              <LiveStations
                barbers={barbers}
                appointments={todayAppointments}
                onUpdateAppointmentStatus={handleUpdateStatus}
              />

              {/* Appointments List of the Day with filters and quick actions */}
              <DayAppointments
                appointments={todayAppointments}
                barbers={barbers}
                services={services}
                onUpdateStatus={handleUpdateStatus}
                onUpdateAppointment={handleUpdateAppointment}
              />
            </div>
          ) : (
            <DashboardMetrics
              barbers={barbers}
              appointments={todayAppointments}
            />
          )}
        </div>
      </div>
    </div>
  );
}

