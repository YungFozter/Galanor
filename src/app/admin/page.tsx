"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [activeTab, setActiveTab] = useState<"salon" | "metrics">("salon");

  useEffect(() => {
    async function fetchData() {
      try {
        const [aptsRes, barbsRes] = await Promise.all([
          fetch("/api/appointments").then((r) => r.json()),
          fetch("/api/barbers").then((r) => r.json()),
        ]);
        if (Array.isArray(aptsRes)) setAppointments(aptsRes);
        if (Array.isArray(barbsRes)) setBarbers(barbsRes);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    }
    fetchData();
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
    .filter((a) => a.status === "confirmed" || a.status === "completed")
    .reduce((acc, curr) => acc + (Number(curr.price) || 0), 0);

  const completedCount = todayAppointments.filter((a) => a.status === "completed").length;
  const pendingCount = todayAppointments.filter(
    (a) => a.status === "confirmed" || a.status === "pending"
  ).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Sub-header & Status Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#4f4537]/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
              Resumen General
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] tracking-tight mt-1">
            Visión Operativa de la Jornada
          </h1>
        </div>

        {/* Quick action shortcuts */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="inline-flex p-1 bg-[#201f21] rounded-xl border border-[#4f4537]/20">
            <button
              onClick={() => setActiveTab("salon")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "salon"
                  ? "bg-[#2a2a2c] text-[#f3be65] shadow-sm font-semibold"
                  : "text-[#d3c4b2] hover:text-[#e5e1e4]"
              }`}
            >
              Vista Salón
            </button>
            <button
              onClick={() => setActiveTab("metrics")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "metrics"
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

      {/* KPI CARDS (4 Columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                width: todayAppointments.length > 0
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

        {/* KPI 4: Cortes agendados pendientes del día */}
        <div className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] p-5 border border-[#4f4537]/30 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:border-[#f3be65]/40 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-3">
            <span
              className="text-xs uppercase tracking-wider text-[#9c8f7e] font-medium truncate"
              title="Cortes agendados pendientes del día"
            >
              Cortes agendados pendientes del día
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
      </div>

      {/* Salón Chairs & Live Stations Grid */}
      <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
              chair
            </span>
            <h2 className="font-display text-lg font-semibold text-[#e5e1e4]">
              Estaciones de Barbería en Tiempo Real
            </h2>
          </div>
          <span className="text-xs text-[#9c8f7e]">Sincronizado con Neon Tech</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {barbers.map((barber, index) => {
            const currentApt = appointments.find(
              (a) => a.barberId === barber.id && a.status === "confirmed"
            );

            return (
              <div
                key={barber.id}
                className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={barber.avatar}
                      alt={barber.name}
                      className="w-10 h-10 rounded-full object-cover border border-[#4f4537]/40"
                    />
                    <div>
                      <h4 className="text-sm font-semibold text-[#e5e1e4]">{barber.name}</h4>
                      <span className="text-[11px] text-[#f3be65]">Silla #{index + 1} • {barber.role}</span>
                    </div>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      currentApt ? "bg-[#22c55e] animate-pulse" : "bg-[#9c8f7e]"
                    }`}
                    title={currentApt ? "En atención" : "Disponible"}
                  />
                </div>

                <div className="p-2.5 rounded-lg bg-[#131315] border border-[#4f4537]/20 text-xs">
                  {currentApt ? (
                    <div>
                      <span className="text-[#9c8f7e] block text-[10px] uppercase">
                        En atención:
                      </span>
                      <span className="font-medium text-[#e5e1e4]">{currentApt.clientName}</span>
                      <span className="text-[#f3be65] block text-[11px] mt-0.5">
                        {currentApt.serviceName} ({currentApt.time} hrs)
                      </span>
                    </div>
                  ) : (
                    <span className="text-[#9c8f7e] italic">
                      Estación libre para asignación
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Appointments List of the Day */}
      <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#4f4537]/20 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#e5e1e4]">
            Turnos del Día ({todayAppointments.length})
          </h3>
          <Link
            href="/admin/agenda"
            className="text-xs text-[#f3be65] hover:underline flex items-center gap-1"
          >
            Ver calendario completo →
          </Link>
        </div>

        <div className="divide-y divide-[#4f4537]/20">
          {todayAppointments.slice(0, 6).map((apt) => (
            <div
              key={apt.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#201f21]/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 text-center font-mono font-bold text-sm text-[#f3be65] bg-[#131315] py-2 rounded-lg border border-[#4f4537]/20">
                  {apt.time}
                </div>
                <div>
                  <div className="font-semibold text-[#e5e1e4] text-sm">{apt.clientName}</div>
                  <div className="text-xs text-[#9c8f7e] flex items-center gap-2 mt-0.5">
                    <span>{apt.serviceName}</span>
                    <span>•</span>
                    <span className="text-[#d3c4b2]">{apt.barberName}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="font-bold text-[#e5e1e4] text-sm">
                  {formatPrice(apt.price)}
                </span>

                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                    apt.status === "confirmed"
                      ? "bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30"
                      : apt.status === "completed"
                      ? "bg-[#3b82f6]/15 text-[#60a5fa] border border-[#3b82f6]/30"
                      : "bg-[#ef4444]/15 text-[#f87171] border border-[#ef4444]/30"
                  }`}
                >
                  {apt.status === "confirmed"
                    ? "Confirmada"
                    : apt.status === "completed"
                    ? "Atendida"
                    : "Cancelada"}
                </span>

                {apt.status === "confirmed" && (
                  <button
                    onClick={() => handleUpdateStatus(apt.id, "completed")}
                    className="px-2.5 py-1 rounded-lg bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 text-xs font-semibold transition-colors"
                  >
                    Atender
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

