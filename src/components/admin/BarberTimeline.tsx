"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Barber, Appointment, Service } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import {
  formatDateISO,
  navigateDate,
  formatDateLabel,
  normalizeAppointmentDate,
} from "./agenda/agendaUtils";
import { AgendaAppointmentDetailDrawer } from "./agenda/AgendaAppointmentDetailDrawer";
import { AgendaAppointmentModal } from "./agenda/AgendaAppointmentModal";

interface BarberTimelineProps {
  barbers: Barber[];
  appointments: Appointment[];
  services?: Service[];
  onSelectAppointment?: (appointment: Appointment) => void;
  onSlotClick?: (slot: { dateStr: string; time: string; barberId: string }) => void;
  onUpdateStatus?: (id: string, newStatus: Appointment["status"]) => void;
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
  hideHeaderNav?: boolean;
}

interface BarberShift {
  shiftStart: string; // "09:00"
  shiftEnd: string;   // "18:30"
}

const DEFAULT_SHIFTS: Record<string, BarberShift> = {
  "barb-1": { shiftStart: "09:00", shiftEnd: "18:30" }, // Matías
  "barb-2": { shiftStart: "10:00", shiftEnd: "19:30" }, // Lucas
  "barb-3": { shiftStart: "13:00", shiftEnd: "21:30" }, // Sebastián
};

export default function BarberTimeline({
  barbers,
  appointments,
  services = [],
  onSelectAppointment,
  onSlotClick,
  onUpdateStatus,
  selectedDate: propDate,
  onDateChange: propOnDateChange,
  hideHeaderNav = false,
}: BarberTimelineProps) {
  // Date State (Controlled by parent or self-contained)
  const [internalDate, setInternalDate] = useState<Date>(() => new Date());
  const activeDate = propDate || internalDate;

  const handleDateNavigate = (direction: -1 | 1) => {
    const next = navigateDate(activeDate, "hoy", direction);
    if (propOnDateChange) {
      propOnDateChange(next);
    } else {
      setInternalDate(next);
    }
  };

  const handleJumpToday = () => {
    const today = new Date();
    if (propOnDateChange) {
      propOnDateChange(today);
    } else {
      setInternalDate(today);
    }
  };

  const handleNativeDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const parts = e.target.value.split("-");
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      const chosen = new Date(y, m, d, 12, 0, 0);
      if (propOnDateChange) {
        propOnDateChange(chosen);
      } else {
        setInternalDate(chosen);
      }
    }
  };

  const [selectedBarberId, setSelectedBarberId] = useState<string>("all");
  const [timeRangeMode, setTimeRangeMode] = useState<"salon" | "extended" | "24h">("salon");
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState<number>(0);
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});

  // Internal Modal / Drawer state when not provided by parent
  const [internalSelectedApt, setInternalSelectedApt] = useState<Appointment | null>(null);
  const [internalModalSlot, setInternalModalSlot] = useState<{
    dateStr: string;
    time: string;
    barberId: string;
  } | null>(null);
  const [isInternalModalOpen, setIsInternalModalOpen] = useState(false);

  // Update current time indicator
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeMinutes(now.getHours() * 60 + now.getMinutes());
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const activeDateIso = formatDateISO(activeDate);
  const isViewingToday = activeDateIso === formatDateISO(new Date());

  // Determine hours range based on mode
  const { startHour, endHour } = useMemo(() => {
    if (timeRangeMode === "24h") return { startHour: 0, endHour: 23 };
    if (timeRangeMode === "extended") return { startHour: 6, endHour: 23 };
    return { startHour: 8, endHour: 21 }; // standard salon
  }, [timeRangeMode]);

  const totalHours = endHour - startHour + 1;
  const hoursArray = Array.from({ length: totalHours }, (_, i) => startHour + i);

  // Filter barbers
  const displayedBarbers =
    selectedBarberId === "all"
      ? barbers
      : barbers.filter((b) => b.id === selectedBarberId);

  // Normalized appointments matching the active date
  const dayAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const normalizedDate = normalizeAppointmentDate(a.date);
      return normalizedDate === activeDateIso;
    });
  }, [appointments, activeDateIso]);

  // Helpers to calculate horizontal position percentage
  const getMinutesFromHourString = (timeStr?: string) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  const rangeStartMinutes = startHour * 60;
  const rangeEndMinutes = (endHour + 1) * 60;
  const totalRangeMinutes = rangeEndMinutes - rangeStartMinutes;

  const getPositionPercentage = (minutes: number) => {
    if (minutes < rangeStartMinutes) return 0;
    if (minutes > rangeEndMinutes) return 100;
    return ((minutes - rangeStartMinutes) / totalRangeMinutes) * 100;
  };

  const isCurrentTimeInRange =
    isViewingToday &&
    currentTimeMinutes >= rangeStartMinutes &&
    currentTimeMinutes <= rangeEndMinutes;
  const currentTimePercentage = getPositionPercentage(currentTimeMinutes);

  const formatHourString = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

  // Workload Metrics for the day
  const timelineKpis = useMemo(() => {
    const totalDayCount = dayAppointments.filter((a) => a.status !== "cancelled").length;
    const completedCount = dayAppointments.filter((a) => a.status === "completed").length;
    const totalDayRevenue = dayAppointments
      .filter((a) => a.status !== "cancelled")
      .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

    // Approximate service time: 45 min per appointment
    const totalBusyMinutes = totalDayCount * 45;
    const totalBusyHours = (totalBusyMinutes / 60).toFixed(1);

    // Estimated total shift hours of active barbers
    const totalShiftMinutes = displayedBarbers.reduce((sum, b) => {
      const shift = DEFAULT_SHIFTS[b.id] || { shiftStart: "09:00", shiftEnd: "19:00" };
      return (
        sum +
        (getMinutesFromHourString(shift.shiftEnd) -
          getMinutesFromHourString(shift.shiftStart))
      );
    }, 0);

    const totalShiftHours = (totalShiftMinutes / 60).toFixed(1);
    const occupancy =
      totalShiftMinutes > 0
        ? Math.min(100, Math.round((totalBusyMinutes / totalShiftMinutes) * 100))
        : 0;

    return {
      totalDayCount,
      completedCount,
      totalDayRevenue,
      totalBusyHours,
      totalShiftHours,
      occupancy,
    };
  }, [dayAppointments, displayedBarbers]);

  // Click appointment handler
  const handleAppointmentClick = (apt: Appointment) => {
    if (onSelectAppointment) {
      onSelectAppointment(apt);
    } else {
      setInternalSelectedApt(apt);
    }
  };

  // Click on empty timeline slot to book
  const handleTrackClick = (
    e: React.MouseEvent<HTMLDivElement>,
    barberId: string
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickRatio = Math.max(0, Math.min(1, clickX / rect.width));
    const clickedMinutes = rangeStartMinutes + clickRatio * totalRangeMinutes;

    // Round to nearest 30 min slot
    const slotMinutes = Math.floor(clickedMinutes / 30) * 30;
    const hours = Math.floor(slotMinutes / 60);
    const mins = slotMinutes % 60;
    const timeFormatted = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

    const slotPayload = {
      dateStr: activeDateIso,
      time: timeFormatted,
      barberId,
    };

    if (onSlotClick) {
      onSlotClick(slotPayload);
    } else {
      setInternalModalSlot(slotPayload);
      setIsInternalModalOpen(true);
    }
  };

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 space-y-6 shadow-xl">
      {/* Top Header: Title, Controls & Date Nav */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#4f4537]/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[24px]">
              view_timeline
            </span>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4]">
              Cronograma Horario de la Jornada
            </h3>
            {isViewingToday && (
              <span className="px-2 py-0.5 rounded-full bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e] text-[10px] font-bold">
                EN VIVO
              </span>
            )}
          </div>
          <p className="text-xs text-[#9c8f7e] mt-1">
            Mapeo continuo de turnos laborales, solapamientos, citas en curso y disponibilidad por barbero
          </p>
        </div>

        {/* Date Controls & Time Range Toggles */}
        {!hideHeaderNav && (
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Date Navigator */}
            <div className="flex items-center gap-1.5 p-1 bg-[#131315] rounded-xl border border-[#4f4537]/30">
              <button
                onClick={() => handleDateNavigate(-1)}
                className="w-7 h-7 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-colors"
                title="Día anterior"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>

              <button
                onClick={handleJumpToday}
                className="px-2.5 h-7 rounded-lg bg-[#201f21] hover:bg-[#f3be65]/15 text-[#f3be65] text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Hoy</span>
              </button>

              <button
                onClick={() => handleDateNavigate(1)}
                className="w-7 h-7 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center transition-colors"
                title="Día siguiente"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>

              <label className="flex items-center gap-1 px-2 h-7 bg-[#201f21] rounded-lg border border-[#4f4537]/25 text-[11px] text-[#d3c4b2] cursor-pointer">
                <input
                  type="date"
                  value={activeDateIso}
                  onChange={handleNativeDateInput}
                  className="bg-transparent text-[#e5e1e4] text-xs font-mono focus:outline-none cursor-pointer [color-scheme:dark]"
                />
              </label>
            </div>

            {/* Range Toggle */}
            <div className="inline-flex p-1 bg-[#131315] rounded-xl border border-[#4f4537]/30 text-xs">
              <button
                onClick={() => setTimeRangeMode("salon")}
                className={`px-2.5 py-1 rounded-lg transition-all font-medium ${
                  timeRangeMode === "salon"
                    ? "bg-[#d4a24c] text-[#432c00] font-bold shadow-sm"
                    : "text-[#9c8f7e] hover:text-[#e5e1e4]"
                }`}
              >
                Salón (08-21h)
              </button>
              <button
                onClick={() => setTimeRangeMode("extended")}
                className={`px-2.5 py-1 rounded-lg transition-all font-medium ${
                  timeRangeMode === "extended"
                    ? "bg-[#d4a24c] text-[#432c00] font-bold shadow-sm"
                    : "text-[#9c8f7e] hover:text-[#e5e1e4]"
                }`}
              >
                Extendido (06-23h)
              </button>
              <button
                onClick={() => setTimeRangeMode("24h")}
                className={`px-2.5 py-1 rounded-lg transition-all font-medium ${
                  timeRangeMode === "24h"
                    ? "bg-[#d4a24c] text-[#432c00] font-bold shadow-sm"
                    : "text-[#9c8f7e] hover:text-[#e5e1e4]"
                }`}
              >
                24h
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Strategic Ribbon for the Day */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Fecha Mapeada</span>
            <span className="text-xs sm:text-sm font-semibold text-[#f3be65]">
              {formatDateLabel(activeDate, "cronograma").replace("Hoy — ", "")}
            </span>
          </div>
          <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
            calendar_today
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Carga de Trabajo</span>
            <span className="text-sm font-mono font-bold text-[#e5e1e4]">
              {timelineKpis.totalBusyHours}h ocupadas{" "}
              <span className="text-[11px] text-[#9c8f7e] font-normal">
                / {timelineKpis.totalShiftHours}h
              </span>
            </span>
          </div>
          <span className="material-symbols-outlined text-[#60a5fa] text-[20px]">
            timelapse
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Ocupación Media</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-mono font-bold text-[#e5e1e4]">
                {timelineKpis.occupancy}%
              </span>
              <div className="w-12 bg-[#201f21] h-1.5 rounded-full overflow-hidden border border-[#4f4537]/30">
                <div
                  className="h-full bg-gradient-to-r from-[#d4a24c] to-[#f3be65] rounded-full"
                  style={{ width: `${timelineKpis.occupancy}%` }}
                />
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
            analytics
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Recaudación en Pista</span>
            <span className="text-sm font-mono font-bold text-[#22c55e]">
              {formatPrice(timelineKpis.totalDayRevenue)}
            </span>
          </div>
          <span className="material-symbols-outlined text-[#22c55e] text-[20px]">
            payments
          </span>
        </div>
      </div>

      {/* Barber Selector Pills */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex p-1 bg-[#131315] rounded-xl border border-[#4f4537]/30 flex-wrap gap-1">
          <button
            onClick={() => setSelectedBarberId("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedBarberId === "all"
                ? "bg-[#2a2a2c] text-[#f3be65] font-bold shadow-sm"
                : "text-[#9c8f7e] hover:text-[#e5e1e4]"
            }`}
          >
            Todo el Salón ({barbers.length})
          </button>
          {barbers.map((barber) => (
            <button
              key={barber.id}
              onClick={() => setSelectedBarberId(barber.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
                selectedBarberId === barber.id
                  ? "bg-[#2a2a2c] text-[#f3be65] font-bold shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <div className="relative w-4 h-4 rounded-full overflow-hidden bg-[#201f21] shrink-0 border border-[#4f4537]/40">
                {barber.avatar && !avatarErrors[barber.id] ? (
                  <Image
                    src={barber.avatar}
                    alt={barber.name}
                    fill
                    sizes="16px"
                    className="object-cover"
                    onError={() =>
                      setAvatarErrors((prev) => ({ ...prev, [barber.id]: true }))
                    }
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[8px] font-bold text-[#f3be65]">
                    {barber.name.slice(0, 1)}
                  </div>
                )}
              </div>
              <span>{barber.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] text-[#9c8f7e] flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#f59e0b]/80 border border-[#f59e0b]"></span>
            <span>Confirmada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#3b82f6]/80 border border-[#3b82f6]"></span>
            <span>Atendida</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#ef4444]/60 border border-[#ef4444]"></span>
            <span>Cancelada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded border border-[#f3be65]/40 bg-[#f3be65]/10"></span>
            <span>Turno Laboral</span>
          </div>
        </div>
      </div>

      {/* Main Continuous Gantt Track (Horizontally scrollable with sticky left barber column) */}
      <div className="overflow-x-auto pb-4 scrollbar-thin">
        <div className="min-w-[840px] space-y-3.5">
          {/* Timeline Hours Header */}
          <div className="flex items-center">
            {/* Left Column Spacer for Barber info (Sticky) */}
            <div className="w-52 shrink-0 text-xs font-semibold uppercase tracking-wider text-[#9c8f7e] sticky left-0 z-20 bg-[#1b1b1d] pr-2">
              Barbero & Puesto
            </div>

            {/* Hours Header Grid */}
            <div
              className="flex-1 grid relative text-center"
              style={{ gridTemplateColumns: `repeat(${totalHours}, minmax(0, 1fr))` }}
            >
              {hoursArray.map((hour) => (
                <div
                  key={hour}
                  className="text-[11px] font-mono text-[#9c8f7e] py-1 border-b border-[#4f4537]/30"
                >
                  {formatHourString(hour)}
                </div>
              ))}
            </div>
          </div>

          {/* Barber Tracks */}
          <div className="space-y-3 relative">
            {/* Real-time Vertical Indicator Line across all tracks */}
            {isCurrentTimeInRange && (
              <div
                className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
                style={{
                  left: `calc(13rem + (100% - 13rem) * ${currentTimePercentage / 100})`,
                }}
              >
                <div className="w-[2px] h-full bg-[#f3be65] shadow-[0_0_10px_rgba(243,190,101,0.9)] animate-pulse" />
                <div className="absolute -top-3.5 px-2 py-0.5 rounded-full bg-[#f3be65] text-[#432c00] text-[9px] font-bold font-mono tracking-tight shadow-md">
                  AHORA
                </div>
              </div>
            )}

            {displayedBarbers.map((barber) => {
              const shift =
                DEFAULT_SHIFTS[barber.id] || { shiftStart: "09:00", shiftEnd: "19:00" };
              const shiftStartMin = getMinutesFromHourString(shift.shiftStart);
              const shiftEndMin = getMinutesFromHourString(shift.shiftEnd);

              const shiftLeftPct = getPositionPercentage(shiftStartMin);
              const shiftRightPct = getPositionPercentage(shiftEndMin);
              const shiftWidthPct = Math.max(0, shiftRightPct - shiftLeftPct);

              // Barber appointments for this date
              const barberApts = dayAppointments.filter(
                (a) => a.barberId === barber.id
              );
              const barberRevenue = barberApts
                .filter((a) => a.status !== "cancelled")
                .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

              const busyMinutes = barberApts.filter((a) => a.status !== "cancelled").length * 45;
              const totalShiftMin = shiftEndMin - shiftStartMin;
              const barberOccupancy =
                totalShiftMin > 0
                  ? Math.min(100, Math.round((busyMinutes / totalShiftMin) * 100))
                  : 0;

              return (
                <div
                  key={barber.id}
                  className="flex items-center rounded-2xl bg-[#131315]/90 border border-[#4f4537]/25 hover:border-[#f3be65]/40 transition-all p-2.5 group"
                >
                  {/* Left Column: Barber Profile (Sticky on horizontal scroll) */}
                  <div className="w-52 shrink-0 flex items-center justify-between pr-3 sticky left-0 z-10 bg-[#131315]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#201f21] border border-[#4f4537]/40 shrink-0">
                        {barber.avatar && !avatarErrors[barber.id] ? (
                          <Image
                            src={barber.avatar}
                            alt={barber.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                            onError={() =>
                              setAvatarErrors((prev) => ({ ...prev, [barber.id]: true }))
                            }
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#f3be65]">
                            {barber.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="truncate">
                        <h4 className="text-xs font-semibold text-[#e5e1e4] truncate group-hover:text-[#f3be65] transition-colors">
                          {barber.name}
                        </h4>
                        <div className="text-[10px] text-[#9c8f7e] font-mono mt-0.5 truncate">
                          Turno: {shift.shiftStart} - {shift.shiftEnd}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-mono font-bold text-[#f3be65] block">
                        {formatPrice(barberRevenue)}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#201f21] text-[#9c8f7e] border border-[#4f4537]/30">
                        {barberOccupancy}% ocupado
                      </span>
                    </div>
                  </div>

                  {/* Right Track: Shift Background + Grid Lines + Appointment Blocks */}
                  <div
                    onClick={(e) => handleTrackClick(e, barber.id)}
                    className="flex-1 h-16 relative rounded-xl bg-[#1b1b1d] border border-[#4f4537]/20 overflow-hidden cursor-crosshair"
                    title={`Click en cualquier espacio para agendar con ${barber.name}`}
                  >
                    {/* Hour Vertical Grid Lines */}
                    <div
                      className="absolute inset-0 grid pointer-events-none"
                      style={{ gridTemplateColumns: `repeat(${totalHours}, minmax(0, 1fr))` }}
                    >
                      {hoursArray.map((hour, idx) => (
                        <div
                          key={hour}
                          className={`h-full border-r border-[#4f4537]/15 ${
                            idx % 2 === 0 ? "bg-[#201f21]/20" : ""
                          }`}
                        />
                      ))}
                    </div>

                    {/* Active Shift Window Highlight */}
                    <div
                      className="absolute top-0 bottom-0 border-x border-[#f3be65]/35 bg-[#f3be65]/[0.06] pointer-events-none"
                      style={{
                        left: `${shiftLeftPct}%`,
                        width: `${shiftWidthPct}%`,
                      }}
                    >
                      <div className="h-full border-t-2 border-t-[#f3be65]/40" />
                    </div>

                    {/* Appointment Blocks along Track */}
                    {barberApts.map((apt) => {
                      const aptStartMin = getMinutesFromHourString(apt.time);
                      const aptDurationMin = 45; // standard duration
                      const aptEndMin = aptStartMin + aptDurationMin;

                      const leftPct = getPositionPercentage(aptStartMin);
                      const widthPct = Math.max(
                        4,
                        getPositionPercentage(aptEndMin) - leftPct
                      );

                      const isCompleted = apt.status === "completed";
                      const isCancelled = apt.status === "cancelled";

                      // Check if appointment is currently active right now
                      const isOngoing =
                        isViewingToday &&
                        currentTimeMinutes >= aptStartMin &&
                        currentTimeMinutes <= aptEndMin;

                      const blockColor = isCompleted
                        ? "bg-[#3b82f6]/25 border-[#3b82f6]/50 text-[#60a5fa] hover:bg-[#3b82f6]/35"
                        : isCancelled
                        ? "bg-[#ef4444]/20 border-[#ef4444]/40 text-[#f87171] opacity-60"
                        : "bg-[#f59e0b]/25 border-[#f59e0b]/60 text-[#fbbf24] shadow-[0_0_10px_rgba(245,158,11,0.25)] hover:bg-[#f59e0b]/35";

                      return (
                        <div
                          key={apt.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAppointmentClick(apt);
                          }}
                          className={`absolute top-1.5 bottom-1.5 rounded-lg border px-2 py-1 text-[10px] font-medium overflow-hidden transition-all hover:z-30 hover:scale-[1.03] active:scale-95 cursor-pointer flex flex-col justify-center ${blockColor} ${
                            isOngoing ? "ring-2 ring-[#f3be65] animate-pulse" : ""
                          }`}
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                          title={`${apt.time} • ${apt.clientName} (${apt.serviceName}) • ${formatPrice(apt.price)}`}
                        >
                          <div className="font-bold truncate leading-tight text-[#e5e1e4] flex items-center gap-1">
                            {isOngoing && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping" />
                            )}
                            <span className="font-mono text-[#f3be65]">{apt.time}</span>
                            <span className="truncate">{apt.clientName.split(" ")[0]}</span>
                          </div>
                          <div className="text-[9px] truncate text-[#d3c4b2] opacity-90 hidden sm:block">
                            {apt.serviceName || "Corte"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Navigation & Tip */}
      <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-between text-xs text-[#9c8f7e] flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
            touch_app
          </span>
          <span>
            <strong className="text-[#e5e1e4]">Interacción inteligente:</strong> Haz click sobre cualquier cita para ver detalles o WhatsApp; haz click en un espacio libre del turno para agendar de inmediato.
          </span>
        </div>

        <Link
          href="/admin/agenda"
          className="text-xs text-[#f3be65] hover:text-[#ffb77b] hover:underline flex items-center gap-1 font-semibold"
        >
          <span>Ir a Agenda Completa</span>
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </Link>
      </div>

      {/* Internal Modals / Drawers when not handled by a parent */}
      <AgendaAppointmentDetailDrawer
        appointment={internalSelectedApt}
        barbers={barbers}
        onClose={() => setInternalSelectedApt(null)}
        onUpdateStatus={
          onUpdateStatus ||
          ((id, st) => {
            if (internalSelectedApt) {
              setInternalSelectedApt({ ...internalSelectedApt, status: st });
            }
          })
        }
        onEdit={(apt) => {
          setInternalSelectedApt(null);
          setInternalModalSlot({
            dateStr: apt.date,
            time: apt.time,
            barberId: apt.barberId,
          });
          setIsInternalModalOpen(true);
        }}
        onDelete={() => setInternalSelectedApt(null)}
      />

      <AgendaAppointmentModal
        isOpen={isInternalModalOpen}
        onClose={() => setIsInternalModalOpen(false)}
        barbers={barbers}
        services={services}
        initialSlot={internalModalSlot}
        onSave={async (payload) => {
          try {
            await fetch("/api/appointments", {
              method: payload.id ? "PATCH" : "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
          } catch (err) {
            console.error(err);
          }
        }}
      />
    </div>
  );
}
