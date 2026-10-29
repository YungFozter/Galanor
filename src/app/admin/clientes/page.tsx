"use client";

import React, { useState, useEffect } from "react";
import { Client } from "@/types/models";
import { formatPrice } from "@/lib/utils";

export default function AdminClientesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    async function loadClients() {
      try {
        const res = await fetch("/api/clients");
        const data = await res.json();
        if (Array.isArray(data)) setClients(data);
      } catch (err) {
        console.error("Error loading clients:", err);
      }
    }
    loadClients();
  }, []);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, notes }),
      });
      const data = await res.json();
      if (data.success && data.client) {
        setClients((prev) => [data.client, ...prev]);
        setIsModalOpen(false);
        setName("");
        setPhone("");
        setEmail("");
      }
    } catch (err) {
      console.error("Error creating client:", err);
    }
  };

  const filteredClients = clients.filter((c) => {
    const matchTier = selectedTier === "all" || c.tier === selectedTier;
    const matchSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchTier && matchSearch;
  });

  const totalPoints = clients.reduce((acc, c) => acc + (c.points || 0), 0);
  const goldCount = clients.filter((c) => c.tier === "Oro").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
            CRM & Retención
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] mt-1">
            Clientes & Club de Fidelidad
          </h1>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs sm:text-sm font-semibold transition-all shadow-md shadow-[#d4a24c]/20 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[19px]">person_add</span>
          <span>Registrar Cliente</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs text-[#9c8f7e] uppercase tracking-wider">Total Clientes</span>
          <div className="font-display text-2xl font-bold text-[#e5e1e4] mt-1">{clients.length}</div>
          <span className="text-[11px] text-[#22c55e]">Base de datos activa</span>
        </div>

        <div className="p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs text-[#9c8f7e] uppercase tracking-wider">Puntos Acumulados</span>
          <div className="font-display text-2xl font-bold text-[#f3be65] mt-1">{totalPoints} pts</div>
          <span className="text-[11px] text-[#9c8f7e]">Canjeables por servicios</span>
        </div>

        <div className="p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs text-[#9c8f7e] uppercase tracking-wider">Clientes Nivel Oro</span>
          <div className="font-display text-2xl font-bold text-[#ffb77b] mt-1">{goldCount} VIPs</div>
          <span className="text-[11px] text-[#f3be65]">Mayor frecuencia de visita</span>
        </div>

        <div className="p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30">
          <span className="text-xs text-[#9c8f7e] uppercase tracking-wider">Retorno Promedio</span>
          <div className="font-display text-2xl font-bold text-[#e5e1e4] mt-1">78%</div>
          <span className="text-[11px] text-[#22c55e]">+5% este mes</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c8f7e] text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar por nombre, teléfono o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e] focus:outline-none focus:border-[#f3be65]"
          />
        </div>

        <div>
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
          >
            <option value="all">Todos los niveles</option>
            <option value="Oro">Nivel Oro</option>
            <option value="Plata">Nivel Plata</option>
            <option value="Bronce">Nivel Bronce</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#201f21] text-[#9c8f7e] uppercase tracking-wider text-[11px] border-b border-[#4f4537]/30">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Cliente</th>
                <th className="py-3.5 px-6 font-semibold">Nivel</th>
                <th className="py-3.5 px-6 font-semibold">Puntos</th>
                <th className="py-3.5 px-6 font-semibold">Visitas</th>
                <th className="py-3.5 px-6 font-semibold">Total Gastado</th>
                <th className="py-3.5 px-6 font-semibold">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4f4537]/20">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#9c8f7e]">
                    No se encontraron clientes registrados.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-[#201f21]/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-[#e5e1e4]">{client.name}</div>
                      <div className="text-xs text-[#9c8f7e]">{client.phone}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${
                          client.tier === "Oro"
                            ? "bg-[#f3be65]/15 text-[#f3be65] border-[#f3be65]/40"
                            : client.tier === "Plata"
                            ? "bg-[#c8c6ca]/15 text-[#c8c6ca] border-[#c8c6ca]/40"
                            : "bg-[#ffb77b]/15 text-[#ffb77b] border-[#ffb77b]/40"
                        }`}
                      >
                        {client.tier}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-[#f3be65]">
                      {client.points} pts
                    </td>
                    <td className="py-4 px-6 text-[#e5e1e4]">{client.totalVisits} visitas</td>
                    <td className="py-4 px-6 font-bold text-[#e5e1e4]">
                      {formatPrice(client.totalSpent)}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#9c8f7e] max-w-xs truncate">
                      {client.notes || "Sin observaciones"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
              <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
                Registrar Cliente
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#9c8f7e] hover:text-[#e5e1e4]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-4">
              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Andrés Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  placeholder="+56 9 8877 6655"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Email (opcional)</label>
                <input
                  type="email"
                  placeholder="cliente@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Notas / Preferencias</label>
                <input
                  type="text"
                  placeholder="Ej: Prefiere tijera, alérgico a talco..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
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
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

