"use client";

import React, { useState, useEffect } from "react";
import { Barber } from "@/types/models";

export default function AdminEquipoPage() {
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Barbero Especialista");
  const [experienceYears, setExperienceYears] = useState(3);
  const [commissionRate, setCommissionRate] = useState(50);
  const [specialties, setSpecialties] = useState("Fade de Precisión, Barba");

  useEffect(() => {
    async function loadBarbers() {
      try {
        const res = await fetch("/api/barbers");
        const data = await res.json();
        if (Array.isArray(data)) setBarbers(data);
      } catch (err) {
        console.error("Error loading barbers:", err);
      }
    }
    loadBarbers();
  }, []);

  const handleCreateBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const specsArray = specialties.split(",").map((s) => s.trim()).filter(Boolean);

    try {
      const res = await fetch("/api/barbers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          experienceYears,
          commissionRate,
          specialties: specsArray,
        }),
      });
      const data = await res.json();
      if (data.success && data.barber) {
        setBarbers((prev) => [data.barber, ...prev]);
        setIsModalOpen(false);
        setName("");
      }
    } catch (err) {
      console.error("Error creating barber:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#f3be65] font-semibold">
            Recursos Humanos & Turnos
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#e5e1e4] mt-1">
            Equipo de Barberos
          </h1>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs sm:text-sm font-semibold transition-all shadow-md shadow-[#d4a24c]/20 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[19px]">person_add</span>
          <span>Agregar Barbero</span>
        </button>
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {barbers.map((barber) => (
          <div
            key={barber.id}
            className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#f3be65]/40 transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center gap-4">
                <img
                  src={barber.avatar}
                  alt={barber.name}
                  className="w-16 h-16 rounded-xl object-cover border border-[#4f4537]/40"
                />
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
                    {barber.name}
                  </h3>
                  <p className="text-xs text-[#f3be65] font-medium">{barber.role}</p>
                  <div className="flex items-center gap-2 text-xs text-[#9c8f7e] mt-1">
                    <span className="flex items-center gap-0.5 text-[#f3be65] font-semibold">
                      ★ {barber.rating}
                    </span>
                    <span>•</span>
                    <span>{barber.experienceYears} años exp.</span>
                  </div>
                </div>
              </div>

              {/* Commission and Shift info */}
              <div className="mt-4 p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[#9c8f7e] block text-[10px] uppercase">Comisión</span>
                  <span className="font-semibold text-[#e5e1e4]">
                    {barber.commissionRate || 50}% sobre servicios
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#22c55e]/15 text-[#22c55e] text-[11px] font-semibold border border-[#22c55e]/30">
                  Turno Activo
                </span>
              </div>

              {/* Specialties */}
              <div className="mt-4">
                <span className="text-[11px] uppercase tracking-wider text-[#9c8f7e] block mb-1.5 font-medium">
                  Especialidades
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {barber.specialties?.map((spec, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-[#131315] border border-[#4f4537]/30 text-xs text-[#d3c4b2]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-between text-xs">
              <span className="text-[#9c8f7e]">Reseñas verificadas: {barber.reviewCount}</span>
              <button className="text-[#f3be65] hover:underline font-medium">
                Editar perfil
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Barber Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
              <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
                Registrar Nuevo Barbero
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#9c8f7e] hover:text-[#e5e1e4]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateBarber} className="space-y-4">
              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Nicolás Barraza"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Rol / Especialidad *</label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#d3c4b2] block mb-1">Años Experiencia</label>
                  <input
                    type="number"
                    min="1"
                    max="40"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#d3c4b2] block mb-1">Comisión (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">
                  Especialidades (separadas por coma)
                </label>
                <input
                  type="text"
                  value={specialties}
                  onChange={(e) => setSpecialties(e.target.value)}
                  placeholder="Low Fade, Ritual de Barba, Tijera"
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
                  Guardar Barbero
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

