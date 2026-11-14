"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Barber } from "@/types/models";
import { TeamFilterState, TeamKpisData, BarberWorkStatus } from "@/types/barberTeam";
import { BarberTeamHeader } from "@/components/admin/equipo/BarberTeamHeader";
import { BarberCard } from "@/components/admin/equipo/BarberCard";
import { BarberModal } from "@/components/admin/equipo/BarberModal";
import { BarberDetailDrawer } from "@/components/admin/equipo/BarberDetailDrawer";
import { BarberPerformanceTable } from "@/components/admin/equipo/BarberPerformanceTable";
import { StaffRoleSwitcher } from "@/components/admin/equipo/StaffRoleSwitcher";
import { useStaffAuth } from "@/contexts/StaffAuthContext";
import { toast } from "sonner";

export default function AdminEquipoPage() {
  const {
    currentRole,
    currentBarberId,
    currentBarberName,
    capabilities,
    isJefe,
    isRecepcion,
    isBarbero,
  } = useStaffAuth();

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

  const currentBarber = useMemo(() => {
    return (
      barbers.find((b) => b.id === currentBarberId) ||
      barbers[0] ||
      null
    );
  }, [barbers, currentBarberId]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4 pb-12">
      {/* Supervisión Header with Filters, Search, EN TURNO HOY and Role Switcher */}
      <BarberTeamHeader
        filters={filters}
        onFilterChange={setFilters}
        onOpenAddModal={() => {
          if (capabilities.canAddBarber) {
            setEditingBarber(null);
            setIsModalOpen(true);
          }
        }}
        onRefresh={() => loadBarbers(true)}
        isRefreshing={isRefreshing}
        specialtiesList={uniqueSpecialties}
        activeOnShift={kpis.activeOnShift}
        totalChairs={kpis.totalChairs}
        canAddBarber={capabilities.canAddBarber}
        roleSwitcherNode={
          <StaffRoleSwitcher
            availableBarbers={barbers.map((b) => ({ id: b.id, name: b.name }))}
          />
        }
      />

      {/* Barber Focus Mode Banner: "Tu Puesto Asignado Hoy" (Solo visible en Modo Barbero) */}
      {isBarbero && currentBarber && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#201f21] via-[#1b1b1d] to-[#201f21] border border-[#f3be65]/40 shadow-xl space-y-3 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <img
                src={
                  currentBarber.avatar ||
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                }
                alt={currentBarber.name}
                className="w-12 h-12 rounded-xl object-cover border-2 border-[#f3be65]/50 shadow-md shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-[#f3be65]/15 border border-[#f3be65]/40 text-[10px] uppercase font-bold text-[#f3be65] tracking-wider">
                    Tu Puesto de Hoy
                  </span>
                  <span className="text-xs text-[#9c8f7e] truncate">• {currentBarber.role}</span>
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#e5e1e4] truncate mt-0.5">
                  {currentBarber.name}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#f3be65] font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">chair</span>
                <span>{currentBarber.chairName || currentBarber.chairId || "Silla 01 • Master"}</span>
              </span>

              <span className="px-3 py-1.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#d3c4b2] font-mono flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#f3be65]">schedule</span>
                <span>{currentBarber.shiftHours || "09:00 - 14:30"}</span>
              </span>

              {/* Quick Self Status Action Button */}
              <button
                type="button"
                onClick={() => {
                  const nextStatus = currentBarber.status === "available" ? "busy" : "available";
                  handleStatusChange(currentBarber.id, nextStatus);
                  toast.success(
                    nextStatus === "busy"
                      ? "Has marcado estado: 🟡 En Servicio con cliente"
                      : "Has marcado estado: 🟢 Disponible en silla"
                  );
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                  currentBarber.status === "busy"
                    ? "bg-amber-400/20 text-amber-300 border-amber-400/40"
                    : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
                <span>
                  {currentBarber.status === "busy"
                    ? "En Servicio (Liberar Silla)"
                    : "Disponible (Tomar Cliente)"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Team Cards Section Title & Status Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#4f4537]/20">
        <div className="flex items-center gap-3">
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#e5e1e4]">
            {isBarbero ? "Colegas & Ocupación de Sillas" : "Barberos & Sillas Asignadas"}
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
                if (capabilities.canEditBarber) {
                  setEditingBarber(b);
                  setIsModalOpen(true);
                }
              }}
              onStatusChange={handleStatusChange}
              canEdit={capabilities.canEditBarber}
              canChangeStatus={
                capabilities.canChangeLiveStatus &&
                (!isBarbero || barber.id === currentBarberId)
              }
              isCurrentBarber={isBarbero && barber.id === currentBarberId}
            />
          ))}
        </div>
      )}

      {/* Step 6: Commercial Performance Table (Exclusivo Jefe) or Personal Card for Barber */}
      {capabilities.canExportFinancials ? (
        <BarberPerformanceTable
          barbers={barbers}
          onSelectBarber={(b) => setSelectedBarber(b)}
        />
      ) : isBarbero && currentBarber ? (
        /* Personal Performance Summary Card for Barber */
        <div className="p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[#f3be65] text-[24px]">
                account_balance_wallet
              </span>
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#e5e1e4]">
                  Tu Rendimiento Personal Este Mes ({currentBarber.name})
                </h3>
                <span className="text-xs text-[#9c8f7e]">
                  Métricas personales y estimación de honorarios acumulados
                </span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold self-start sm:self-center">
              Pacto: {currentBarber.commissionRate || 50}% en Servicios
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
            <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/25 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                Servicios Atendidos
              </span>
              <div className="font-serif text-2xl font-semibold text-[#e5e1e4]">
                86
              </div>
              <span className="text-[11px] text-emerald-400 font-medium">+12% vs. mes anterior</span>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/25 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                Facturación Generada
              </span>
              <div className="font-serif text-2xl font-semibold text-[#e5e1e4]">
                Bs. 7.420
              </div>
              <span className="text-[11px] text-[#9c8f7e]">
                Estación {currentBarber.chairName || "Silla 01"}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-[#f3be65]/40 space-y-1 shadow-sm">
              <span className="text-[10px] uppercase tracking-wider text-[#f3be65] font-semibold block">
                Tus Honorarios a Cobrar
              </span>
              <div className="font-serif text-2xl font-semibold text-[#f3be65]">
                Bs. 3.710
              </div>
              <span className="text-[11px] text-[#d3c4b2]">Liquidación quincenal</span>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/25 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] block">
                Calificación Clientes
              </span>
              <div className="font-serif text-2xl font-semibold text-[#f3be65] flex items-center gap-1">
                <span>★</span>
                <span>{currentBarber.rating || "5.0"}</span>
              </div>
              <span className="text-[11px] text-[#9c8f7e]">
                {currentBarber.reviewCount || 140} opiniones verificadas
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* Step 4: Full Barber Management Modal for Jefe */}
      {capabilities.canAddBarber && (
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
      )}

      {/* Step 5: Technical Folio & Detail Drawer for Barber */}
      <BarberDetailDrawer
        barber={selectedBarber}
        isOpen={Boolean(selectedBarber)}
        onClose={() => setSelectedBarber(null)}
        onEditClick={(b) => {
          if (capabilities.canEditBarber) {
            setSelectedBarber(null);
            setEditingBarber(b);
            setIsModalOpen(true);
          }
        }}
        onStatusChange={handleStatusChange}
        canViewCommissions={
          capabilities.canViewCommissions &&
          (capabilities.canViewOtherBarberCommissions || selectedBarber?.id === currentBarberId)
        }
        canEdit={capabilities.canEditBarber}
        canChangeStatus={
          capabilities.canChangeLiveStatus &&
          (!isBarbero || selectedBarber?.id === currentBarberId)
        }
        isCurrentBarber={isBarbero && selectedBarber?.id === currentBarberId}
        isJefe={isJefe}
      />
    </div>
  );
}


