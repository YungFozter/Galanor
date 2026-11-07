"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Barber, Appointment } from "@/types/models";
import { useIsMounted } from "@/components/admin/agenda/agendaUtils";

export type StationStatus = "available" | "busy" | "off_duty" | "absent";

interface LiveStationsProps {
  barbers: Barber[];
  appointments: Appointment[];
  onUpdateAppointmentStatus?: (id: string, newStatus: Appointment["status"]) => void;
}

interface BarberShift {
  shiftStart: string;
  shiftEnd: string;
  days: number[]; // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
}

const DEFAULT_SHIFTS: Record<string, BarberShift> = {
  "barb-1": { shiftStart: "09:00", shiftEnd: "18:30", days: [1, 2, 3, 4, 5, 6] },
  "barb-2": { shiftStart: "10:00", shiftEnd: "19:30", days: [1, 2, 3, 4, 5, 6] },
  "barb-3": { shiftStart: "14:00", shiftEnd: "22:00", days: [1, 2, 3, 4, 5, 6] },
};

const STATUS_GROUPS: {
  id: StationStatus;
  title: string;
  filterLabel: string;
  badgeLabel: string;
  icon: string;
  dotColor: string;
  accentBorder: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  cardBg: string;
  emptyMessage: string;
}[] = [
  {
    id: "available",
    title: "Disponibles para Atención",
    filterLabel: "Disponibles",
    badgeLabel: "Disponible",
    icon: "check_circle",
    dotColor: "bg-[#22c55e]",
    accentBorder: "border-[#22c55e]/30",
    badgeBg: "bg-[#22c55e]/15",
    badgeText: "text-[#22c55e]",
    badgeBorder: "border-[#22c55e]/30",
    cardBg: "from-[#1b1b1d] to-[#121c15]/40",
    emptyMessage: "No hay barberos con estaciones libres en este momento.",
  },
  {
    id: "busy",
    title: "En Asiento / Atendiendo",
    filterLabel: "En Atención",
    badgeLabel: "En Atención",
    icon: "content_cut",
    dotColor: "bg-[#f59e0b]",
    accentBorder: "border-[#f59e0b]/30",
    badgeBg: "bg-[#f59e0b]/15",
    badgeText: "text-[#f59e0b]",
    badgeBorder: "border-[#f59e0b]/30",
    cardBg: "from-[#1b1b1d] to-[#241c11]/40",
    emptyMessage: "No hay cortes en curso en las estaciones en este minuto.",
  },
  {
    id: "off_duty",
    title: "Fuera de Horario / Próximos Turnos",
    filterLabel: "Fuera de Turno",
    badgeLabel: "Fuera de Turno",
    icon: "schedule",
    dotColor: "bg-[#9c8f7e]",
    accentBorder: "border-[#4f4537]/30",
    badgeBg: "bg-[#2a2a2c]",
    badgeText: "text-[#d3c4b2]",
    badgeBorder: "border-[#4f4537]/40",
    cardBg: "from-[#1b1b1d] to-[#171719]/40",
    emptyMessage: "Todos los barberos del equipo están en turno activo hoy.",
  },
  {
    id: "absent",
    title: "Ausencias / Bajas de Hoy",
    filterLabel: "Ausentes",
    badgeLabel: "Ausente",
    icon: "person_off",
    dotColor: "bg-[#ef4444]",
    accentBorder: "border-[#ef4444]/30",
    badgeBg: "bg-[#ef4444]/15",
    badgeText: "text-[#f87171]",
    badgeBorder: "border-[#ef4444]/30",
    cardBg: "from-[#1b1b1d] to-[#231315]/40",
    emptyMessage: "Asistencia perfecta: no hay ausencias reportadas para la jornada.",
  },
];

export default function LiveStations({
  barbers,
  appointments,
  onUpdateAppointmentStatus,
}: LiveStationsProps) {
  const [filter, setFilter] = useState<"all" | StationStatus>("all");
  const [statusOverrides, setStatusOverrides] = useState<Record<string, StationStatus>>({});
  const [activeMenuBarberId, setActiveMenuBarberId] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    off_duty: true,
  });

  const isMounted = useIsMounted();

  const toggleSectionCollapse = (groupId: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Compute status for each barber
  const computeBarberState = (barber: Barber) => {
    const override = statusOverrides[barber.id];

    // Check for explicit in_progress attention (client currently in chair)
    const inProgressApt = appointments.find(
      (a) => a.barberId === barber.id && a.status === "in_progress"
    );

    // If not explicitly marked in_progress, check if a scheduled appointment is ongoing right now (+- 20m)
    let timeAlignedApt: Appointment | undefined = undefined;
    const now = new Date();
    if (isMounted) {
      const currentMins = now.getHours() * 60 + now.getMinutes();
      timeAlignedApt = appointments.find((a) => {
        if (a.barberId !== barber.id) return false;
        if (a.status !== "confirmed" && a.status !== "pending") return false;
        const [h, m] = (a.time || "00:00").split(":").map(Number);
        const slotMins = (h || 0) * 60 + (m || 0);
        return Math.abs(slotMins - currentMins) <= 20;
      });
    }

    const activeApt = inProgressApt || timeAlignedApt;

    const pendingApts = appointments.filter(
      (a) => a.barberId === barber.id && (a.status === "confirmed" || a.status === "pending" || a.status === "in_progress")
    );

    if (override) {
      let info = "";
      if (override === "available") info = "Asiento libre • Listo para recibir cliente";
      else if (override === "busy") {
        info = activeApt
          ? `En corte: ${activeApt.clientName} (${activeApt.time} hrs)`
          : "En atención directa en asiento";
      } else if (override === "off_duty") {
        info = "Fuera de turno asignado manualmente";
      } else if (override === "absent") {
        info =
          pendingApts.length > 0
            ? `Ausente reportado (${pendingApts.length} cita${pendingApts.length > 1 ? "s" : ""} agendada${pendingApts.length > 1 ? "s" : ""})`
            : "Ausente reportado hoy";
      }

      return {
        status: override,
        currentApt: override === "busy" ? activeApt : undefined,
        info,
        pendingAptsCount: pendingApts.length,
      };
    }

    // Auto busy if has active confirmed appointment
    if (activeApt) {
      return {
        status: "busy" as StationStatus,
        currentApt: activeApt,
        info: `En corte: ${activeApt.clientName} • ${activeApt.serviceName || "Corte"} (${activeApt.time} hrs)`,
        pendingAptsCount: pendingApts.length,
      };
    }

    // Shift evaluation
    const currentHourMin = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const currentDay = now.getDay();
    const shift = DEFAULT_SHIFTS[barber.id] || {
      shiftStart: "10:00",
      shiftEnd: "19:00",
      days: [1, 2, 3, 4, 5, 6],
    };

    if (!shift.days.includes(currentDay)) {
      return {
        status: "off_duty" as StationStatus,
        info: "Día de descanso programado",
        pendingAptsCount: pendingApts.length,
      };
    }

    if (currentHourMin < shift.shiftStart) {
      return {
        status: "off_duty" as StationStatus,
        info: `Turno inicia a las ${shift.shiftStart} hrs`,
        pendingAptsCount: pendingApts.length,
      };
    }

    if (currentHourMin >= shift.shiftEnd) {
      return {
        status: "off_duty" as StationStatus,
        info: `Turno finalizado (${shift.shiftEnd} hrs)`,
        pendingAptsCount: pendingApts.length,
      };
    }

    return {
      status: "available" as StationStatus,
      info: `Disponible • En turno hasta las ${shift.shiftEnd} hrs`,
      pendingAptsCount: pendingApts.length,
    };
  };

  // Build classified list
  const enrichedBarbers = barbers.map((barber, index) => {
    const computed = computeBarberState(barber);
    return {
      ...barber,
      chairNumber: index + 1,
      ...computed,
    };
  });

  // Counts by status
  const counts: Record<StationStatus, number> = {
    available: enrichedBarbers.filter((b) => b.status === "available").length,
    busy: enrichedBarbers.filter((b) => b.status === "busy").length,
    off_duty: enrichedBarbers.filter((b) => b.status === "off_duty").length,
    absent: enrichedBarbers.filter((b) => b.status === "absent").length,
  };

  const handleSetOverride = (barberId: string, status: StationStatus) => {
    setStatusOverrides((prev) => ({ ...prev, [barberId]: status }));
    setActiveMenuBarberId(null);
  };

  const handleClearOverride = (barberId: string) => {
    setStatusOverrides((prev) => {
      const copy = { ...prev };
      delete copy[barberId];
      return copy;
    });
    setActiveMenuBarberId(null);
  };

  const filteredGroups = STATUS_GROUPS.filter((g) => {
    if (filter === "all") return true;
    return g.id === filter;
  });

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#4f4537]/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[22px]">chair</span>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4]">
              Asientos en Tiempo Real
            </h2>
          </div>
          <p className="text-xs text-[#9c8f7e] mt-1">
            Supervisión física de asientos agrupados por estado operativo y turno.
          </p>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filter === "all"
                ? "bg-[#2a2a2c] text-[#f3be65] font-semibold shadow-sm border border-[#f3be65]/30"
                : "bg-[#201f21] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/20"
            }`}
          >
            Todos ({barbers.length})
          </button>

          <button
            onClick={() => setFilter("available")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filter === "available"
                ? "bg-[#22c55e]/20 text-[#22c55e] font-semibold border border-[#22c55e]/40"
                : "bg-[#201f21] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/20"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span>
            <span>Disponibles ({counts.available})</span>
          </button>

          <button
            onClick={() => setFilter("busy")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filter === "busy"
                ? "bg-[#f59e0b]/20 text-[#f59e0b] font-semibold border border-[#f59e0b]/40"
                : "bg-[#201f21] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/20"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
            <span>En Atención ({counts.busy})</span>
          </button>

          <button
            onClick={() => {
              setFilter("off_duty");
              setCollapsedSections((prev) => ({ ...prev, off_duty: false }));
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filter === "off_duty"
                ? "bg-[#353437] text-[#e5e1e4] font-semibold border border-[#4f4537]/60"
                : "bg-[#201f21] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/20"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#9c8f7e]"></span>
            <span>Fuera de Turno ({counts.off_duty})</span>
          </button>

          <button
            onClick={() => setFilter("absent")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filter === "absent"
                ? "bg-[#ef4444]/20 text-[#f87171] font-semibold border border-[#ef4444]/40"
                : "bg-[#201f21] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/20"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#ef4444]"></span>
            <span>Ausentes ({counts.absent})</span>
          </button>
        </div>
      </div>

      {/* Grouped Stations Sections */}
      <div className="space-y-6">
        {filteredGroups.map((group) => {
          const groupBarbers = enrichedBarbers.filter((b) => b.status === group.id);

          // If in "all" view and this group is empty, don't show empty block unless it has items or is filtered
          if (filter === "all" && groupBarbers.length === 0) {
            return null;
          }

          const isCollapsible = group.id === "off_duty";
          const isCollapsed = isCollapsible && !!collapsedSections[group.id];

          return (
            <div
              key={group.id}
              className={`rounded-2xl border ${group.accentBorder} bg-[#171719]/60 p-4 sm:p-5 transition-all duration-300 ${
                isCollapsed ? "space-y-0" : "space-y-4"
              }`}
            >
              {/* Group Header */}
              <div
                onClick={() => {
                  if (isCollapsible) toggleSectionCollapse(group.id);
                }}
                className={`flex items-center justify-between flex-wrap gap-2 ${
                  isCollapsible ? "cursor-pointer select-none group/hdr" : ""
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-3 h-3 rounded-full ${group.dotColor} ${
                      group.id === "busy" ? "animate-pulse" : ""
                    }`}
                  ></span>
                  <h3 className="font-display text-base font-semibold text-[#e5e1e4] group-hover/hdr:text-[#f3be65] transition-colors">
                    {group.title}
                  </h3>
                  {isCollapsible && isCollapsed && (
                    <span className="text-[11px] text-[#9c8f7e] italic hidden sm:inline">
                      (Colapsado • Clic para ver {groupBarbers.length}{" "}
                      {groupBarbers.length === 1 ? "asiento" : "asientos"})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${group.badgeBg} ${group.badgeText} ${group.badgeBorder}`}
                  >
                    {groupBarbers.length === 1
                      ? `1 asiento`
                      : `${groupBarbers.length} asientos`}
                  </span>

                  {isCollapsible && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSectionCollapse(group.id);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] flex items-center justify-center text-[#9c8f7e] hover:text-[#e5e1e4] transition-all border border-[#4f4537]/20"
                      title={isCollapsed ? "Expandir sección" : "Colapsar sección"}
                      aria-expanded={!isCollapsed}
                    >
                      <span
                        className={`material-symbols-outlined text-[19px] transition-transform duration-300 ${
                          isCollapsed ? "rotate-0" : "rotate-180"
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Group Grid or Empty */}
              {!isCollapsed && (
                groupBarbers.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#9c8f7e] italic bg-[#131315]/50 rounded-xl border border-[#4f4537]/20">
                    {group.emptyMessage}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                  {groupBarbers.map((barber) => {
                    const isMenuOpen = activeMenuBarberId === barber.id;
                    const hasOverride = !!statusOverrides[barber.id];

                    return (
                      <div
                        key={barber.id}
                        className={`relative rounded-xl border ${group.accentBorder} bg-gradient-to-b ${group.cardBg} p-4 flex flex-col justify-between space-y-3 shadow-md hover:shadow-lg transition-all duration-200`}
                      >
                        {/* Top: Avatar, Name, Chair & Quick Menu */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img
                                src={barber.avatar}
                                alt={barber.name}
                                className="w-11 h-11 rounded-full object-cover border border-[#4f4537]/40"
                              />
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#1b1b1d] ${group.dotColor} ${
                                  group.id === "busy" ? "animate-pulse" : ""
                                }`}
                              />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-[#e5e1e4] leading-tight">
                                {barber.name}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[11px] text-[#f3be65] font-medium">
                                  Silla #{barber.chairNumber}
                                </span>
                                <span className="text-[#9c8f7e] text-[10px]">•</span>
                                <span className="text-[11px] text-[#9c8f7e] truncate max-w-[120px]">
                                  {barber.role}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Status Override Dropdown Trigger */}
                          <div className="relative">
                            <button
                              onClick={() =>
                                setActiveMenuBarberId(isMenuOpen ? null : barber.id)
                              }
                              className="p-1 rounded-lg text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21] transition-colors"
                              title="Cambiar estado del barbero"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                more_vert
                              </span>
                            </button>

                            {/* Dropdown Menu */}
                            {isMenuOpen && (
                              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-[#201f21] border border-[#4f4537]/40 shadow-2xl py-1.5 z-20 text-xs">
                                <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#9c8f7e] tracking-wider border-b border-[#4f4537]/20">
                                  Cambiar Estado
                                </div>
                                <button
                                  onClick={() => handleSetOverride(barber.id, "available")}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#22c55e] flex items-center gap-2"
                                >
                                  <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span>
                                  Marcar Disponible
                                </button>
                                <button
                                  onClick={() => handleSetOverride(barber.id, "busy")}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f59e0b] flex items-center gap-2"
                                >
                                  <span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
                                  Marcar en Atención
                                </button>
                                <button
                                  onClick={() => handleSetOverride(barber.id, "off_duty")}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#d3c4b2] flex items-center gap-2"
                                >
                                  <span className="w-2 h-2 rounded-full bg-[#9c8f7e]"></span>
                                  Marcar Fuera de Turno
                                </button>
                                <button
                                  onClick={() => handleSetOverride(barber.id, "absent")}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f87171] flex items-center gap-2"
                                >
                                  <span className="w-2 h-2 rounded-full bg-[#ef4444]"></span>
                                  Marcar Ausente
                                </button>
                                {hasOverride && (
                                  <>
                                    <div className="my-1 border-t border-[#4f4537]/20"></div>
                                    <button
                                      onClick={() => handleClearOverride(barber.id)}
                                      className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f3be65] flex items-center gap-2"
                                    >
                                      <span className="material-symbols-outlined text-[14px]">
                                        restart_alt
                                      </span>
                                      Restablecer automático
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Mid: Status description box */}
                        <div className="p-3 rounded-lg bg-[#131315]/80 border border-[#4f4537]/20 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${group.badgeBg} ${group.badgeText}`}
                            >
                              {group.badgeLabel}
                            </span>
                            {hasOverride && (
                              <span className="text-[10px] text-[#f3be65] italic">
                                Manual
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-[#e5e1e4] font-medium leading-relaxed">
                            {barber.info}
                          </p>

                          {/* If absent and has appointments pending */}
                          {barber.status === "absent" && barber.pendingAptsCount > 0 && (
                            <div className="pt-1.5 border-t border-[#ef4444]/20 flex items-center justify-between text-[11px] text-[#f87171]">
                              <span>⚠️ {barber.pendingAptsCount} turnos agendados</span>
                              <Link
                                href="/admin/agenda"
                                className="underline hover:text-[#fff] text-[10px]"
                              >
                                Reasignar
                              </Link>
                            </div>
                          )}
                        </div>

                        {/* Bottom: Quick Action Buttons based on status */}
                        <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                          {barber.status === "available" && (
                            <Link
                              href={`/admin/agenda?barberId=${barber.id}&nueva=1`}
                              className="w-full py-1.5 px-3 rounded-lg bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#22c55e] border border-[#22c55e]/30 font-semibold text-center transition-all flex items-center justify-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[16px]">add</span>
                              <span>Asignar Cita Express</span>
                            </Link>
                          )}

                          {barber.status === "busy" && (
                            <div className="w-full flex items-center gap-2">
                              {barber.currentApt && onUpdateAppointmentStatus ? (
                                <button
                                  onClick={() =>
                                    onUpdateAppointmentStatus(barber.currentApt!.id, "completed")
                                  }
                                  className="flex-1 py-1.5 px-3 rounded-lg bg-[#22c55e]/20 hover:bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/30 font-semibold transition-all flex items-center justify-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-[15px]">
                                    check
                                  </span>
                                  <span>Finalizar Corte</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleSetOverride(barber.id, "available")}
                                  className="flex-1 py-1.5 px-3 rounded-lg bg-[#22c55e]/20 hover:bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/30 font-semibold transition-all"
                                >
                                  Liberar Asiento
                                </button>
                              )}
                            </div>
                          )}

                          {barber.status === "off_duty" && (
                            <button
                              onClick={() => handleSetOverride(barber.id, "available")}
                              className="w-full py-1.5 px-3 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#d3c4b2] border border-[#4f4537]/30 font-medium transition-all flex items-center justify-center gap-1"
                            >
                              <span className="material-symbols-outlined text-[15px]">
                                play_arrow
                              </span>
                              <span>Habilitar Turno Ahora</span>
                            </button>
                          )}

                          {barber.status === "absent" && (
                            <button
                              onClick={() => handleSetOverride(barber.id, "available")}
                              className="w-full py-1.5 px-3 rounded-lg bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#f87171] border border-[#ef4444]/30 font-semibold transition-all flex items-center justify-center gap-1"
                            >
                              <span className="material-symbols-outlined text-[15px]">
                                check_circle
                              </span>
                              <span>Reincorporar al Salón</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
