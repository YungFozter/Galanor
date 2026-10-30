"use client";

import React, { useState } from "react";
import { Appointment } from "@/types/models";
import { formatPrice } from "@/lib/utils";

interface CheckAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CheckAppointmentModal({
  isOpen,
  onClose,
}: CheckAppointmentModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Appointment[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch("/api/appointments?all=true");
      const allAppointments: Appointment[] = await res.json();

      const cleanQuery = query.trim().toLowerCase();
      const digitsOnly = cleanQuery.replace(/\D/g, "");

      const matched = allAppointments.filter((apt) => {
        const phoneDigits = (apt.clientPhone || "").replace(/\D/g, "");
        const nameLower = (apt.clientName || "").toLowerCase();
        const idLower = (apt.id || "").toLowerCase();

        const matchesPhone =
          digitsOnly.length >= 4 && phoneDigits.includes(digitsOnly);
        const matchesName = nameLower.includes(cleanQuery);
        const matchesId = idLower === cleanQuery;

        return matchesPhone || matchesName || matchesId;
      });

      setResults(matched);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    try {
      const res = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "cancelled" }),
      });
      if (res.ok) {
        setResults((prev) =>
          prev.map((apt) =>
            apt.id === id ? { ...apt, status: "cancelled" } : apt
          )
        );
      }
    } catch {
      // Ignore error
    }
  };

  const getStatusBadge = (status: Appointment["status"]) => {
    switch (status) {
      case "confirmed":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Confirmada
          </span>
        );
      case "completed":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
            Completada
          </span>
        );
      case "cancelled":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
            Cancelada
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            Pendiente
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="animate-modal-pop relative w-full max-w-lg bg-[#131315] border border-[#4f4537]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.07] flex items-center justify-between bg-[#1b1b1d]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#f3be65]/15 border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65]">
              <span className="material-symbols-outlined text-[22px]">
                event_available
              </span>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Consultar Mi Cita
              </h3>
              <p className="text-xs text-[#9c8f7e]">
                Revisa el estado de tu turno sin necesidad de iniciar sesión
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="p-5 border-b border-white/[0.06] bg-[#161618]">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] mb-2">
            Número de Celular / WhatsApp o Nombre
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="material-symbols-outlined text-[19px] text-[#9c8f7e] absolute left-3.5 top-1/2 -translate-y-1/2">
                search
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. 72125280 o tu nombre completo..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0e0e10] border border-[#4f4537]/40 text-sm text-white placeholder-[#9c8f7e]/50 focus:outline-none focus:border-[#f3be65]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f3be65] to-[#d4a24c] text-[#281900] font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Buscando..." : "Buscar"}
            </button>
          </div>
        </form>

        {/* Results */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {!searched ? (
            <div className="text-center py-8 space-y-2">
              <span className="material-symbols-outlined text-[38px] text-[#9c8f7e]/50">
                manage_search
              </span>
              <p className="text-sm text-[#d3c4b2] font-medium">
                Ingresa el teléfono o nombre con el que reservaste
              </p>
              <p className="text-xs text-[#9c8f7e] max-w-xs mx-auto">
                Podrás ver la fecha, hora, barbero asignado o cancelar tu cita si surge algún imprevisto.
              </p>
            </div>
          ) : loading ? (
            <div className="text-center py-8 text-sm text-[#9c8f7e]">
              Consultando base de datos...
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <span className="material-symbols-outlined text-[36px] text-[#9c8f7e]">
                event_busy
              </span>
              <p className="text-sm text-white font-medium">
                No encontramos reservas asociadas a &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#9c8f7e]">
                Verifica que el número de teléfono o nombre esté escrito correctamente.
              </p>
            </div>
          ) : (
            results.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/40 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#9c8f7e]">
                      Código #{apt.id}
                    </span>
                    <h4 className="text-sm font-bold text-white">
                      {apt.serviceName || "Servicio de Barbería"}
                    </h4>
                  </div>
                  {getStatusBadge(apt.status)}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-[#d3c4b2] bg-[#0e0e10] p-3 rounded-lg border border-white/[0.04]">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
                      calendar_today
                    </span>
                    <span>{apt.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
                      schedule
                    </span>
                    <span>{apt.time} hrs</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#f3be65]">
                      person
                    </span>
                    <span>{apt.barberName || "Maestro Barbero"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold text-[#f3be65]">
                    <span className="material-symbols-outlined text-[16px]">
                      payments
                    </span>
                    <span>{formatPrice(apt.price)}</span>
                  </div>
                </div>

                {apt.status === "confirmed" && (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleCancelAppointment(apt.id)}
                      className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        cancel
                      </span>
                      <span>Cancelar Turno</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

