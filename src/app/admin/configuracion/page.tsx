"use client";

import React, { useState, useEffect } from "react";
import { BusinessHour } from "@/types/models";

export default function AdminConfiguracionPage() {
  const [salonName, setSalonName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [chairsCount, setChairsCount] = useState(5);
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (data?.tenant) {
          setSalonName(data.tenant.name || "");
          setAddress(data.tenant.address || "");
          setPhone(data.tenant.phone || "");
          setChairsCount(data.tenant.chairsCount || 5);
        }
        if (Array.isArray(data?.hours)) {
          setHours(data.hours);
        }
      } catch (err) {
        console.error("Error loading settings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleHourChange = (
    id: string,
    field: keyof BusinessHour,
    val: string | boolean
  ) => {
    setHours((prev) =>
      prev.map((h) => (h.id === id ? { ...h, [field]: val } : h))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: salonName,
          address,
          phone,
          chairsCount,
          hours,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Failed to save settings:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
            Parámetros de Operación
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] mt-1">
            Horarios & Datos del Salón
          </h1>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e] text-xs font-semibold">
            <span className="material-symbols-outlined text-[16px]">check</span>
            <span>Ajustes guardados con éxito</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Salon General Info */}
        <div className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-4">
          <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
            Información del Estudio
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Nombre de la Barbería</label>
              <input
                type="text"
                value={salonName}
                onChange={(e) => setSalonName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Teléfono / WhatsApp</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Dirección Física</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">
                Sillas / Puestos de Trabajo Activos
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={chairsCount}
                onChange={(e) => setChairsCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>
          </div>
        </div>

        {/* Business Hours */}
        <div className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-4">
          <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
            <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
              Horarios Semanales de Atención
            </h3>
            <span className="text-xs text-[#9c8f7e]">Habilita o pausa días de atención</span>
          </div>

          <div className="space-y-3">
            {hours.map((h) => (
              <div
                key={h.id}
                className="p-3.5 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="w-28 font-semibold text-sm text-[#e5e1e4] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#f3be65]" />
                  <span>{h.dayName}</span>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#d3c4b2]">
                    <input
                      type="checkbox"
                      checked={!h.isClosed}
                      onChange={(e) => handleHourChange(h.id, "isClosed", !e.target.checked)}
                      className="w-4 h-4 rounded bg-[#131315] border border-[#4f4537]/40 text-[#f3be65] focus:ring-0"
                    />
                    <span>{h.isClosed ? "Cerrado" : "Abierto"}</span>
                  </label>

                  {!h.isClosed && (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={h.openTime}
                        onChange={(e) => handleHourChange(h.id, "openTime", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4]"
                      />
                      <span className="text-xs text-[#9c8f7e]">a</span>
                      <input
                        type="time"
                        value={h.closeTime}
                        onChange={(e) => handleHourChange(h.id, "closeTime", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4]"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-8 py-3 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-sm font-semibold shadow-lg shadow-[#d4a24c]/20 transition-all cursor-pointer"
          >
            Guardar Todos los Ajustes
          </button>
        </div>
      </form>
    </div>
  );
}

