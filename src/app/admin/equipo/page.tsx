"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Barber } from "@/types/models";
import { TeamFilterState, TeamKpisData, BarberWorkStatus } from "@/types/barberTeam";
import { BarberTeamHeader } from "@/components/admin/equipo/BarberTeamHeader";
import { BarberCard } from "@/components/admin/equipo/BarberCard";
import { BarberModal } from "@/components/admin/equipo/BarberModal";
import { BarberDetailDrawer } from "@/components/admin/equipo/BarberDetailDrawer";
import { BarberPerformanceTable } from "@/components/admin/equipo/BarberPerformanceTable";
import { toast } from "sonner";

export default function AdminEquipoPage() {
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);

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
      toast.error("Error al cargar equipo de barberos");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBarbers();
  }, [loadBarbers]);

  // Handle live status toggle directly by the Jefe
  const handleStatusChange = async (barberId: string, newStatus: BarberWorkStatus) => {
    // Optimistic local update
    setBarbers((prev) =>
      prev.map((b) => (b.id === barberId ? { ...b, status: newStatus } : b))
    );
    setSelectedBarber((prev) =>
      prev && prev.id === barberId ? { ...prev, status: newStatus } : prev
    );

    try {
      const res = await fetch("/api/barbers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: barberId, status: newStatus }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Error al actualizar estado");
      }
    } catch (err) {
      console.error("Error updating barber status:", err);
      loadBarbers(true);
      throw err;
    }
  };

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

  const handleSaveSuccess = (savedBarber: Barber, isEdit: boolean) => {
    if (isEdit) {
      setBarbers((prev) =>
        prev.map((b) => (b.id === savedBarber.id ? savedBarber : b))
      );
    } else {
      setBarbers((prev) => [savedBarber, ...prev]);
    }
    setEditingBarber(null);
  };

  const handleDeactivateSuccess = (barberId: string) => {
    setBarbers((prev) => prev.filter((b) => b.id !== barberId));
    setEditingBarber(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4 pb-12">
      {/* Supervisión Header with Filters, Search and EN TURNO HOY */}
      <BarberTeamHeader
        filters={filters}
        onFilterChange={setFilters}
        onOpenAddModal={() => {
          setEditingBarber(null);
          setIsModalOpen(true);
        }}
        onRefresh={() => loadBarbers(true)}
        isRefreshing={isRefreshing}
        specialtiesList={uniqueSpecialties}
        activeOnShift={kpis.activeOnShift}
        totalChairs={kpis.totalChairs}
      />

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
            <BarberCard
              key={barber.id}
              barber={barber}
              onViewProfile={(b) => setSelectedBarber(b)}
              onEditProfile={(b) => {
                setEditingBarber(b);
                setIsModalOpen(true);
              }}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Step 6: Team Commercial Performance Table & Commission Breakdown */}
      <BarberPerformanceTable
        barbers={barbers}
        onSelectBarber={(b) => setSelectedBarber(b)}
      />

      {/* Step 4: Full Barber Management Modal for Jefe */}
      <BarberModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBarber(null);
        }}
        barberToEdit={editingBarber}
        onSaveSuccess={handleSaveSuccess}
        onDeactivateSuccess={handleDeactivateSuccess}
      />

      {/* Step 5: Technical Folio & Detail Drawer for Barber */}
      <BarberDetailDrawer
        barber={selectedBarber}
        isOpen={Boolean(selectedBarber)}
        onClose={() => setSelectedBarber(null)}
        onEditClick={(b) => {
          setSelectedBarber(null);
          setEditingBarber(b);
          setIsModalOpen(true);
        }}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}


