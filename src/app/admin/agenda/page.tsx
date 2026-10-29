"use client";

import React, { useState, useEffect } from "react";
import { Appointment, Barber, Service } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { TIME_SLOTS } from "@/data/mockData";

export default function AdminAgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Appointment Form state
  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");
  const [newServiceId, setNewServiceId] = useState("");
  const [newBarberId, setNewBarberId] = useState("");
  const [newTime, setNewTime] = useState("10:00");
  const [newDate, setNewDate] = useState("Hoy");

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
        console.error("Failed to load agenda:", err);
      }
    }
    loadData();
  }, []);

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientPhone || !newServiceId || !newBarberId) return;

    const serv = services.find((s) => s.id === newServiceId);
    const barb = barbers.find((b) => b.id === newBarberId);

    const payload = {
      clientName: newClientName,
      clientPhone: newClientPhone,
      serviceId: newServiceId,
      barberId: newBarberId,
      time: newTime,
      date: newDate,
      price: serv?.price || 15000,
      status: "confirmed",
    };

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.appointment) {
        setAppointments((prev) => [
          {
            ...data.appointment,
            serviceName: serv?.name,
            barberName: barb?.name,
          },
          ...prev,
        ]);
        setIsModalOpen(false);
        setNewClientName("");
        setNewClientPhone("");
      }
    } catch (err) {
      console.error("Error creating appointment:", err);
    }
  };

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

  const filteredAppointments = appointments.filter((a) => {
    const matchBarber = selectedBarber === "all" || a.barberId === selectedBarber;
    const matchStatus = selectedStatus === "all" || a.status === selectedStatus;
    const matchSearch =
      a.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.clientPhone.includes(searchTerm);
    return matchBarber && matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
            Planificación Operativa
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] mt-1">
            Agenda & Calendario de Citas
          </h1>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs sm:text-sm font-semibold transition-all shadow-md shadow-[#d4a24c]/20 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[19px]">add</span>
          <span>Agendar Turno</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search Input */}
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c8f7e] text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar por cliente o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e] focus:outline-none focus:border-[#f3be65]"
          />
        </div>

        {/* Barber Filter */}
        <div>
          <select
            value={selectedBarber}
            onChange={(e) => setSelectedBarber(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
          >
            <option value="all">Todos los barberos</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
          >
            <option value="all">Todos los estados</option>
            <option value="confirmed">Confirmadas</option>
            <option value="completed">Atendidas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>
      </div>

      {/* Appointments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAppointments.length === 0 ? (
          <div className="col-span-full p-12 text-center text-[#9c8f7e] bg-[#1b1b1d] rounded-2xl border border-[#4f4537]/20">
            No hay citas que coincidan con los filtros seleccionados.
          </div>
        ) : (
          filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className="p-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#f3be65]/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#f3be65] bg-[#201f21] px-2.5 py-1 rounded-md border border-[#4f4537]/30">
                      {apt.time}
                    </span>
                    <span className="text-xs text-[#9c8f7e]">{apt.date}</span>
                  </div>

                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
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
                </div>

                <div className="mt-3">
                  <h4 className="text-base font-semibold text-[#e5e1e4]">{apt.clientName}</h4>
                  <p className="text-xs text-[#9c8f7e] mt-0.5">{apt.clientPhone}</p>
                </div>

                <div className="mt-3 p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 text-xs flex justify-between items-center">
                  <div>
                    <span className="text-[#e5e1e4] font-medium block">
                      {apt.serviceName || "Corte de Autor"}
                    </span>
                    <span className="text-[#f3be65] text-[11px] block mt-0.5">
                      con {apt.barberName}
                    </span>
                  </div>
                  <span className="font-bold text-[#e5e1e4] text-sm">
                    {formatPrice(apt.price)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#4f4537]/20">
                {apt.status === "confirmed" && (
                  <button
                    onClick={() => handleUpdateStatus(apt.id, "completed")}
                    className="flex-1 py-1.5 rounded-lg bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    <span>Marcar Atendida</span>
                  </button>
                )}
                {apt.status !== "cancelled" && (
                  <button
                    onClick={() => handleUpdateStatus(apt.id, "cancelled")}
                    className="px-3 py-1.5 rounded-lg bg-[#201f21] hover:bg-red-500/20 text-[#9c8f7e] hover:text-red-400 text-xs transition-colors flex items-center justify-center"
                    title="Cancelar Cita"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Manual Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
              <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
                Nueva Cita Manual
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#9c8f7e] hover:text-[#e5e1e4]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-4">
              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Nombre del Cliente *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Marcelo Díaz"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  placeholder="+56 9 1234 5678"
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#d3c4b2] block mb-1">Servicio *</label>
                  <select
                    required
                    value={newServiceId}
                    onChange={(e) => setNewServiceId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="">Seleccionar servicio</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({formatPrice(s.price)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[#d3c4b2] block mb-1">Barbero *</label>
                  <select
                    required
                    value={newBarberId}
                    onChange={(e) => setNewBarberId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="">Seleccionar barbero</option>
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#d3c4b2] block mb-1">Día</label>
                  <select
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="Hoy">Hoy</option>
                    <option value="Mañana">Mañana</option>
                    <option value="En 2 días">En 2 días</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[#d3c4b2] block mb-1">Hora</label>
                  <select
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot} hrs
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#201f21] text-xs text-[#d3c4b2] hover:text-[#e5e1e4]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs font-semibold shadow-md shadow-[#d4a24c]/20"
                >
                  Confirmar Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

