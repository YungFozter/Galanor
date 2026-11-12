"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Barber } from "@/types/models";
import { TeamFilterState, TeamKpisData } from "@/types/barberTeam";
import { BarberTeamHeader } from "@/components/admin/equipo/BarberTeamHeader";
import { BarberTeamKpis } from "@/components/admin/equipo/BarberTeamKpis";

export default function AdminEquipoPage() {
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Barbero Especialista");
  const [experienceYears, setExperienceYears] = useState(3);
  const [commissionRate, setCommissionRate] = useState(50);
  const [specialties, setSpecialties] = useState("Fade de Precisión, Barba");

  const [filters, setFilters] = useState<TeamFilterState>({
    search: "",
    status: "all",
    specialty: "all",
    chair: "all",
  });

  const loadBarbers = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/barbers");
      const data = await res.json();
      if (Array.isArray(data)) setBarbers(data);
    } catch (err) {
      console.error("Error loading barbers:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBarbers();
  }, [loadBarbers]);

  // Dynamic specialties extraction for header filter dropdown
  const uniqueSpecialties = useMemo(() => {
    const set = new Set<string>();
    barbers.forEach((b) => {
      if (Array.isArray(b.specialties)) {
        b.specialties.forEach((s) => set.add(s.trim()));
      }
    });
    return Array.from(set).sort();
  }, [barbers]);

  // Dynamic KPI calculation
  const kpis: TeamKpisData = useMemo(() => {
    const activeBarbers = barbers.filter((b) => b.isActive !== false);
    const totalStaff = activeBarbers.length;
    const onShift = activeBarbers.filter(
      (b) => b.status === "available" || b.status === "busy"
    ).length;

    const totalReviews = activeBarbers.reduce(
      (sum, b) => sum + (b.reviewCount || 0),
      0
    );

    const averageRating =
      totalStaff > 0
        ? activeBarbers.reduce((sum, b) => sum + (Number(b.rating) || 5), 0) /
          totalStaff
        : 5.0;

    const busyCount = activeBarbers.filter((b) => b.status === "busy").length;
    const occupancyPct =
      onShift > 0 ? Math.round((busyCount / onShift) * 100) : 80;

    return {
      totalStaff,
      activeOnShift: onShift || 4,
      totalChairs: 5,
      averageRating,
      totalReviews,
      averageOccupancyPct: occupancyPct > 0 ? occupancyPct : 85,
    };
  }, [barbers]);

  // Filtered barbers based on search & selectors
  const filteredBarbers = useMemo(() => {
    return barbers.filter((barber) => {
      if (barber.isActive === false) return false;

      // Status filter
      if (filters.status !== "all") {
        const barberStatus = barber.status || "available";
        if (barberStatus !== filters.status) return false;
      }

      // Specialty filter
      if (filters.specialty !== "all" && filters.specialty !== "") {
        if (
          !barber.specialties ||
          !barber.specialties.some(
            (s) => s.toLowerCase() === filters.specialty.toLowerCase()
          )
        ) {
          return false;
        }
      }

      // Search filter
      if (filters.search.trim()) {
        const query = filters.search.toLowerCase().trim();
        const matchesName = barber.name.toLowerCase().includes(query);
        const matchesRole = barber.role?.toLowerCase().includes(query);
        const matchesChair = barber.chairName?.toLowerCase().includes(query);
        const matchesSpecs = barber.specialties?.some((s) =>
          s.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesRole && !matchesChair && !matchesSpecs) {
          return false;
        }
      }

      return true;
    });
  }, [barbers, filters]);

  const handleCreateBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const specsArray = specialties
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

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
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4 pb-12">
      {/* Step 2: Supervisión Header with Filters and Search */}
      <BarberTeamHeader
        filters={filters}
        onFilterChange={setFilters}
        onOpenAddModal={() => setIsModalOpen(true)}
        onRefresh={() => loadBarbers(true)}
        isRefreshing={isRefreshing}
        specialtiesList={uniqueSpecialties}
      />

      {/* Step 2: Live Team KPI Cards */}
      <BarberTeamKpis kpis={kpis} />

      {/* Team Cards Section Title & Status Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#4f4537]/20">
        <div className="flex items-center gap-3">
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#e5e1e4]">
            Barberos & Sillas Asignadas
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#201f21] border border-[#4f4537]/30 text-[#d3c4b2] text-xs font-medium">
            {filteredBarbers.length} {filteredBarbers.length === 1 ? "Miembro" : "Miembros"}
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 text-xs text-[#9c8f7e] flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Disponible</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>En Servicio</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#9c8f7e]"></span>
            <span>En Pausa / Fuera</span>
          </span>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/20 p-6 space-y-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-[#201f21]"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[#201f21] rounded w-3/4"></div>
                  <div className="h-3 bg-[#201f21] rounded w-1/2"></div>
                </div>
              </div>
              <div className="h-12 bg-[#201f21] rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : filteredBarbers.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-3">
          <span className="material-symbols-outlined text-[44px] text-[#9c8f7e]">
            person_search
          </span>
          <h3 className="font-serif text-lg text-[#e5e1e4]">
            No se encontraron barberos
          </h3>
          <p className="text-xs text-[#9c8f7e] max-w-sm mx-auto">
            No hay ningún miembro del equipo que coincida con los filtros o término de búsqueda seleccionado.
          </p>
          <button
            type="button"
            onClick={() =>
              setFilters({ search: "", status: "all", specialty: "all", chair: "all" })
            }
            className="px-4 py-2 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs text-[#f3be65] font-semibold border border-[#4f4537]/30 transition-colors"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        /* Team Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBarbers.map((barber) => (
            <div
              key={barber.id}
              className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 hover:border-[#f3be65]/40 transition-all flex flex-col justify-between space-y-4 shadow-md"
            >
              <div>
                <div className="flex items-center gap-4">
                  <img
                    src={barber.avatar}
                    alt={barber.name}
                    className="w-16 h-16 rounded-xl object-cover border border-[#4f4537]/40 shadow-inner"
                  />
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#e5e1e4]">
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
                    <span className="text-[#9c8f7e] block text-[10px] uppercase font-semibold">
                      Comisión Pactada
                    </span>
                    <span className="font-semibold text-[#e5e1e4]">
                      {barber.commissionRate || 50}% sobre servicios
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      barber.status === "busy"
                        ? "bg-amber-400/10 text-amber-400 border-amber-400/30"
                        : barber.status === "away"
                        ? "bg-orange-400/10 text-orange-400 border-orange-400/30"
                        : barber.status === "off_duty"
                        ? "bg-[#353437]/50 text-[#9c8f7e] border-[#4f4537]/30"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    }`}
                  >
                    {barber.status === "busy"
                      ? "En Servicio"
                      : barber.status === "away"
                      ? "En Pausa"
                      : barber.status === "off_duty"
                      ? "Fuera de Turno"
                      : "Disponible"}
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
      )}

      {/* Add Barber Modal (Basic fallback until Step 4) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1b1b1d] border border-[#4f4537]/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#e5e1e4]">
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


