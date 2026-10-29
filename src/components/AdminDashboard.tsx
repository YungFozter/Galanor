"use client";

import React, { useState } from "react";
import { Appointment, Barber } from "@/types/barbershop";
import { formatPrice } from "@/lib/utils";
import {
  Calendar,
  Clock,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  Filter,
  Search,
} from "lucide-react";

interface AdminDashboardProps {
  appointments: Appointment[];
  barbers: Barber[];
  onUpdateStatus: (id: string, newStatus: Appointment["status"]) => void;
  onOpenNewBooking: () => void;
}

export function AdminDashboard({
  appointments,
  barbers,
  onUpdateStatus,
  onOpenNewBooking,
}: AdminDashboardProps) {
  const [selectedBarberFilter, setSelectedBarberFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredAppointments = appointments.filter((apt) => {
    const matchesBarber =
      selectedBarberFilter === "all" || apt.barberId === selectedBarberFilter;
    const matchesSearch =
      apt.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.clientPhone.includes(searchTerm);
    return matchesBarber && matchesSearch;
  });

  // Calculate stats
  const totalRevenue = appointments
    .filter((a) => a.status === "confirmed" || a.status === "completed")
    .reduce((sum, a) => sum + a.price, 0);

  const confirmedCount = appointments.filter((a) => a.status === "confirmed").length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] inline-block animate-pulse" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              Panel de Gestión Galanor
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Control de agenda, turnos en tiempo real e ingresos del día.
          </p>
        </div>

        <button
          onClick={onOpenNewBooking}
          className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#f59e0b] text-[#090a0f] font-bold text-sm shadow-lg shadow-[#d4af37]/20 hover:shadow-[#d4af37]/35 flex items-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Agendar Turno Manual</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total revenue */}
        <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.08] relative overflow-hidden">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium">
            <span>Ingresos Hoy</span>
            <TrendingUp className="w-4 h-4 text-[#d4af37]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-2">
            {formatPrice(totalRevenue)}
          </div>
          <div className="text-[11px] text-[#22c55e] mt-1 font-medium">
            Calculado con citas activas
          </div>
        </div>

        {/* Citas programadas */}
        <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.08]">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium">
            <span>Citas Confirmadas</span>
            <Calendar className="w-4 h-4 text-[#f59e0b]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-2">
            {confirmedCount}
          </div>
          <div className="text-[11px] text-neutral-400 mt-1">Por atender hoy</div>
        </div>

        {/* Completadas */}
        <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.08]">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium">
            <span>Cortes Atendidos</span>
            <CheckCircle className="w-4 h-4 text-[#22c55e]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-2">
            {completedCount}
          </div>
          <div className="text-[11px] text-[#22c55e] mt-1">100% puntualidad</div>
        </div>

        {/* Barberos en turno */}
        <div className="p-5 rounded-2xl bg-[#11141c] border border-white/[0.08]">
          <div className="flex items-center justify-between text-neutral-400 text-xs font-medium">
            <span>Barberos en Turno</span>
            <Users className="w-4 h-4 text-[#d4af37]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-2">
            {barbers.length}
          </div>
          <div className="text-[11px] text-neutral-400 mt-1">3 estaciones activas</div>
        </div>
      </div>

      {/* Controls: Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por cliente, teléfono o servicio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#11141c] border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:border-[#d4af37]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-neutral-400" />
          <select
            value={selectedBarberFilter}
            onChange={(e) => setSelectedBarberFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-[#11141c] border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:border-[#d4af37]"
          >
            <option value="all">Todos los barberos</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Appointments Table / Cards for responsive */}
      <div className="rounded-2xl bg-[#11141c] border border-white/[0.08] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="text-base font-semibold text-white font-serif">
            Citas Programadas ({filteredAppointments.length})
          </h2>
          <span className="text-xs text-neutral-400">Orden cronológico</span>
        </div>

        {/* Mobile card list */}
        <div className="block md:hidden divide-y divide-white/[0.06]">
          {filteredAppointments.length === 0 ? (
            <div className="p-8 text-center text-xs text-neutral-500">
              No se encontraron citas con los filtros aplicados.
            </div>
          ) : (
            filteredAppointments.map((apt) => (
              <div key={apt.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#f4d171] font-bold">
                      {apt.time}
                    </span>
                    <span className="text-xs text-neutral-400">• {apt.date}</span>
                  </div>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      apt.status === "confirmed"
                        ? "bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/30"
                        : apt.status === "completed"
                        ? "bg-[#3b82f6]/10 text-[#60a5fa] border border-[#3b82f6]/30"
                        : "bg-[#ef4444]/10 text-[#f87171] border border-[#ef4444]/30"
                    }`}
                  >
                    {apt.status === "confirmed"
                      ? "Confirmada"
                      : apt.status === "completed"
                      ? "Completada"
                      : "Cancelada"}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-white text-sm">{apt.clientName}</div>
                  <div className="text-xs text-neutral-400">{apt.clientPhone}</div>
                </div>

                <div className="text-xs bg-[#181c26] p-2.5 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-neutral-300 block">{apt.serviceName}</span>
                    <span className="text-neutral-500 text-[11px]">con {apt.barberName}</span>
                  </div>
                  <span className="font-bold text-white">{formatPrice(apt.price)}</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  {apt.status === "confirmed" && (
                    <button
                      onClick={() => onUpdateStatus(apt.id, "completed")}
                      className="flex-1 py-1.5 rounded-lg bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Completar
                    </button>
                  )}
                  {apt.status !== "cancelled" && (
                    <button
                      onClick={() => onUpdateStatus(apt.id, "cancelled")}
                      className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-neutral-400 hover:text-red-400 text-xs flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#151924] text-neutral-400 uppercase tracking-wider text-[11px] border-b border-white/[0.08]">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Horario</th>
                <th className="py-3.5 px-6 font-semibold">Cliente</th>
                <th className="py-3.5 px-6 font-semibold">Servicio</th>
                <th className="py-3.5 px-6 font-semibold">Barbero</th>
                <th className="py-3.5 px-6 font-semibold">Monto</th>
                <th className="py-3.5 px-6 font-semibold">Estado</th>
                <th className="py-3.5 px-6 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No se encontraron citas disponibles.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-mono font-bold text-white text-sm">
                        {apt.time}
                      </div>
                      <div className="text-neutral-500 text-xs">{apt.date}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-white">{apt.clientName}</div>
                      <div className="text-neutral-400 text-xs">{apt.clientPhone}</div>
                    </td>
                    <td className="py-4 px-6 text-neutral-300 font-medium">
                      {apt.serviceName}
                    </td>
                    <td className="py-4 px-6 text-neutral-300">
                      <span className="px-2.5 py-1 rounded-md bg-[#181c26] text-xs font-medium">
                        {apt.barberName}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-white">
                      {formatPrice(apt.price)}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`text-[11px] px-2.5 py-1 rounded-full font-semibold ${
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
                          ? "Completada"
                          : "Cancelada"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      {apt.status === "confirmed" && (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "completed")}
                          title="Marcar como atendida"
                          className="px-2.5 py-1 rounded-lg bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e] hover:bg-[#22c55e]/20 text-xs font-medium transition-colors"
                        >
                          Atendida
                        </button>
                      )}
                      {apt.status !== "cancelled" && (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "cancelled")}
                          title="Cancelar cita"
                          className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-neutral-400 hover:text-red-400 text-xs transition-colors"
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

