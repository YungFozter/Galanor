"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Barber, Appointment, Service } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import {
  formatDateISO,
  navigateDate,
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
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const now = new Date();
      return now.getHours() * 60 + now.getMinutes();
    }
    return 0;
  });
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});

  // Internal Modal / Drawer state when not provided by parent
  const [internalSelectedApt, setInternalSelectedApt] = useState<Appointment | null>(null);
  const [internalModalSlot, setInternalModalSlot] = useState<{
    dateStr: string;
    time: string;
    barberId: string;
  } | null>(null);
  const [isInternalModalOpen, setIsInternalModalOpen] = useState(false);

  // Update current time indicator every 10 seconds
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeMinutes(now.getHours() * 60 + now.getMinutes());
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const activeDateIso = formatDateISO(activeDate);
  const isViewingToday = activeDateIso === formatDateISO(new Date());

  // Normalized appointments matching the active date
  const dayAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const normalizedDate = normalizeAppointmentDate(a.date);
      return normalizedDate === activeDateIso;
    });
  }, [appointments, activeDateIso]);

  // Current formatted time in 24h format (e.g., "07:45", "14:30")
  const currentFormattedTime = useMemo(() => {
    const hours = Math.floor(currentTimeMinutes / 60);
    const mins = currentTimeMinutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  }, [currentTimeMinutes]);

  // Determine hours range based on mode, today's current time, and appointments
  const { startHour, endHour } = useMemo(() => {
    let s = 8;
    let e = 21;
    if (timeRangeMode === "24h") {
      return { startHour: 0, endHour: 23 };
    }
    if (timeRangeMode === "extended") {
      s = 6;
      e = 23;
    }

    // If viewing today, dynamically adapt range so current time is never excluded
    if (isViewingToday && currentTimeMinutes > 0) {
      const currentH = Math.floor(currentTimeMinutes / 60);
      if (currentH < s) {
        s = Math.max(0, currentH);
      }
      if (currentH > e) {
        e = Math.min(23, currentH);
      }
    }

    // Also accommodate appointments outside standard hours
    dayAppointments.forEach((apt) => {
      if (apt.time) {
        const [h] = apt.time.split(":").map(Number);
        if (!isNaN(h)) {
          if (h < s) s = Math.max(0, h);
          if (h > e) e = Math.min(23, h);
        }
      }
    });

    return { startHour: s, endHour: e };
  }, [timeRangeMode, isViewingToday, currentTimeMinutes, dayAppointments]);

  const totalHours = endHour - startHour + 1;
  const hoursArray = Array.from({ length: totalHours }, (_, i) => startHour + i);
  const rulerHours = Array.from({ length: totalHours + 1 }, (_, i) => startHour + i);

  // Filter barbers
  const displayedBarbers =
    selectedBarberId === "all"
      ? barbers
      : barbers.filter((b) => b.id === selectedBarberId);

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
    currentTimeMinutes > 0 &&
    currentTimeMinutes >= rangeStartMinutes &&
    currentTimeMinutes <= rangeEndMinutes;
  const currentTimePercentage = getPositionPercentage(currentTimeMinutes);

  const formatHourString = (hour: number) => {
    if (hour === 24) return "24:00";
    return `${String(hour).padStart(2, "0")}:00`;
  };

  // Total Day Revenue
  const totalDayRevenue = useMemo(() => {
    return dayAppointments
      .filter((a) => a.status !== "cancelled")
      .reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  }, [dayAppointments]);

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
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-4 sm:p-6 space-y-5 shadow-xl">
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

      {/* Recaudación final diaria */}
      <div className="p-4 rounded-xl bg-[#131315] border border-[#4f4537]/30 flex items-center justify-between shadow-sm">
        <div>
          <span className="text-xs uppercase tracking-wider text-[#9c8f7e] block font-semibold">
            Recaudación final diaria
          </span>
          <span className="text-xl sm:text-2xl font-mono font-bold text-[#22c55e] mt-1 block">
            {formatPrice(totalDayRevenue)}
          </span>
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center text-[#22c55e]">
          <span className="material-symbols-outlined text-[24px]">payments</span>
        </div>
      </div>

      {/* Barber Selector Pills & Legend */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex p-1 bg-[#131315] rounded-xl border border-[#4f4537]/30 flex-wrap gap-1 max-w-full overflow-x-auto scrollbar-none">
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
              <span className="whitespace-nowrap">{barber.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2.5 text-[10px] sm:text-[11px] text-[#9c8f7e] flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#f59e0b]/80 border border-[#f59e0b]" />
            <span>Confirmada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#3b82f6]/80 border border-[#3b82f6]" />
            <span>Atendida</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#ef4444]/60 border border-[#ef4444]" />
            <span>Cancelada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded border border-[#f3be65]/40 bg-[#f3be65]/10" />
            <span>Turno Laboral</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. DESKTOP VIEW (>= md): SIDE-BY-SIDE WITH STICKY COLUMN */}
      {/* ======================================================== */}
      <div className="hidden md:block overflow-x-auto pb-4 scrollbar-thin">
        <div className="min-w-[1080px] space-y-3.5 relative pt-7">
          {/* Real-time Vertical Indicator Line across ruler and all tracks */}
          {isCurrentTimeInRange && (
            <div
              className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
              style={{
                left: `calc(0.625rem + 20rem + (100% - 20rem - 1.25rem) * ${currentTimePercentage / 100})`,
              }}
            >
              {/* Live 24h Time Badge positioned directly in the ruler bar */}
              <div className="absolute top-0.5 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#f3be65] text-[#241700] text-[10px] font-bold font-mono tracking-wider shadow-[0_2px_10px_rgba(243,190,101,0.6)] z-25 flex items-center gap-1.5 border border-[#ffe099] leading-tight select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c2410c] animate-pulse" />
                <span>{currentFormattedTime}</span>
              </div>
              {/* Vertical Golden Line traversing the Hours Ruler Bar and all tracks */}
              <div className="w-[2px] h-full bg-[#f3be65] shadow-[0_0_10px_rgba(243,190,101,0.9)]" />
            </div>
          )}

          {/* Timeline Hours Header */}
          <div className="flex items-center px-2.5">
            {/* Left Column Spacer for Barber info (Sticky) */}
            <div className="w-80 shrink-0 text-xs font-semibold uppercase tracking-wider text-[#9c8f7e] sticky left-0 z-30 bg-[#1b1b1d] pr-4">
              Barbero & Puesto
            </div>

            {/* Hours Ruler Bar */}
            <div className="flex-1 relative h-7 border-b border-[#4f4537]/30 select-none">
              {rulerHours.map((hour, idx) => {
                const pct = getPositionPercentage(hour * 60);
                const isFirst = idx === 0;
                const isLast = idx === rulerHours.length - 1;

                return (
                  <div
                    key={hour}
                    className={`absolute bottom-0 flex flex-col pointer-events-none ${
                      isFirst
                        ? "items-start left-0"
                        : isLast
                        ? "items-end right-0"
                        : "items-center -translate-x-1/2"
                    }`}
                    style={!isFirst && !isLast ? { left: `${pct}%` } : undefined}
                  >
                    <span className="text-[11px] font-mono text-[#9c8f7e] leading-none mb-1">
                      {formatHourString(hour)}
                    </span>
                    <span className="w-px h-1.5 bg-[#4f4537]/60" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Barber Tracks */}
          <div className="space-y-3 relative pt-1.5">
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

              const busyMinutes =
                barberApts.filter((a) => a.status !== "cancelled").length * 45;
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
                  <div className="w-80 shrink-0 flex items-center justify-between pr-4 sticky left-0 z-30 bg-[#131315] border-r border-[#4f4537]/20">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-11 h-11 rounded-full overflow-hidden bg-[#201f21] border border-[#4f4537]/40 shrink-0 shadow-sm">
                        {barber.avatar && !avatarErrors[barber.id] ? (
                          <Image
                            src={barber.avatar}
                            alt={barber.name}
                            fill
                            sizes="44px"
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
                      <div className="flex flex-col">
                        <h4 className="text-sm font-bold text-[#e5e1e4] group-hover:text-[#f3be65] transition-colors leading-tight whitespace-nowrap">
                          {barber.name}
                        </h4>
                        <div className="text-xs text-[#9c8f7e] font-mono mt-0.5 whitespace-nowrap flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px] text-[#f3be65]/80">
                            schedule
                          </span>
                          <span>
                            Turno: {shift.shiftStart} – {shift.shiftEnd}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                              barberOccupancy >= 75
                                ? "bg-[#ef4444]/15 border-[#ef4444]/30 text-[#f87171]"
                                : barberOccupancy >= 40
                                ? "bg-[#f59e0b]/15 border-[#f59e0b]/30 text-[#fbbf24]"
                                : "bg-[#22c55e]/15 border-[#22c55e]/30 text-[#22c55e]"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            <span>{barberOccupancy}% ocupado hoy</span>
                          </span>
                          <span className="text-[10px] text-[#9c8f7e]">
                            ({barberApts.length}{" "}
                            {barberApts.length === 1 ? "turno" : "turnos"})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 pl-2">
                      <span className="text-xs font-mono font-bold text-[#f3be65] block whitespace-nowrap">
                        {formatPrice(barberRevenue)}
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
                      style={{
                        gridTemplateColumns: `repeat(${totalHours}, minmax(0, 1fr))`,
                      }}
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
                      const aptDurationMin = 45;
                      const aptEndMin = aptStartMin + aptDurationMin;

                      const leftPct = getPositionPercentage(aptStartMin);
                      const widthPct = Math.max(
                        4,
                        getPositionPercentage(aptEndMin) - leftPct
                      );

                      const isInProgress = apt.status === "in_progress";
                      const isCompleted = apt.status === "completed";
                      const isCancelled = apt.status === "cancelled";

                      const isOngoing =
                        isInProgress ||
                        (isViewingToday &&
                          currentTimeMinutes >= aptStartMin &&
                          currentTimeMinutes <= aptEndMin &&
                          !isCompleted &&
                          !isCancelled);

                      const blockColor = isInProgress
                        ? "bg-[#f3be65]/35 border-[#f3be65] text-[#f3be65] shadow-[0_0_14px_rgba(243,190,101,0.4)] ring-1 ring-[#f3be65]/80"
                        : isCompleted
                        ? "bg-[#22c55e]/20 border-[#22c55e]/50 text-[#4ade80] hover:bg-[#22c55e]/30"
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
                          className={`absolute top-1.5 bottom-1.5 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium overflow-hidden transition-all hover:z-30 hover:scale-[1.03] active:scale-95 cursor-pointer flex flex-col justify-center min-w-[54px] ${blockColor} ${
                            isOngoing ? "ring-2 ring-[#f3be65] animate-pulse" : ""
                          }`}
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                          title={`${apt.time} • ${apt.clientName} (${apt.serviceName}) • ${formatPrice(apt.price)}`}
                        >
                          <div className="font-mono text-[9px] font-bold text-[#f3be65] leading-none flex items-center gap-1">
                            {isOngoing && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping shrink-0" />
                            )}
                            <span>{apt.time}</span>
                          </div>
                          <div className="text-[10px] font-semibold text-[#e5e1e4] truncate leading-tight mt-0.5">
                            {apt.clientName.split(" ")[0]}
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

      {/* ======================================================== */}
      {/* 2. MOBILE VIEW (< md): STACKED CARD + SCRUBBABLE TRACK    */}
      {/* ======================================================== */}
      <div className="md:hidden space-y-4">
        {displayedBarbers.map((barber) => {
          const shift =
            DEFAULT_SHIFTS[barber.id] || { shiftStart: "09:00", shiftEnd: "19:00" };
          const shiftStartMin = getMinutesFromHourString(shift.shiftStart);
          const shiftEndMin = getMinutesFromHourString(shift.shiftEnd);

          const shiftLeftPct = getPositionPercentage(shiftStartMin);
          const shiftRightPct = getPositionPercentage(shiftEndMin);
          const shiftWidthPct = Math.max(0, shiftRightPct - shiftLeftPct);

          const barberApts = dayAppointments.filter((a) => a.barberId === barber.id);
          const barberRevenue = barberApts
            .filter((a) => a.status !== "cancelled")
            .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

          const busyMinutes =
            barberApts.filter((a) => a.status !== "cancelled").length * 45;
          const totalShiftMin = shiftEndMin - shiftStartMin;
          const barberOccupancy =
            totalShiftMin > 0
              ? Math.min(100, Math.round((busyMinutes / totalShiftMin) * 100))
              : 0;

          return (
            <div
              key={barber.id}
              className="rounded-2xl bg-[#131315] border border-[#4f4537]/30 p-3.5 space-y-3 shadow-md"
            >
              {/* Stacked Top: Full-Width Barber Profile Header */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#4f4537]/20">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden bg-[#201f21] border border-[#4f4537]/40 shrink-0 shadow-sm">
                    {barber.avatar && !avatarErrors[barber.id] ? (
                      <Image
                        src={barber.avatar}
                        alt={barber.name}
                        fill
                        sizes="44px"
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
                  <div>
                    <h4 className="text-sm font-bold text-[#e5e1e4] leading-tight">
                      {barber.name}
                    </h4>
                    <div className="text-xs text-[#9c8f7e] font-mono mt-0.5 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-[#f3be65]/80">
                        schedule
                      </span>
                      <span>
                        Turno: {shift.shiftStart} – {shift.shiftEnd}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-mono font-bold text-[#f3be65] block">
                    {formatPrice(barberRevenue)}
                  </span>
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                        barberOccupancy >= 75
                          ? "bg-[#ef4444]/15 border-[#ef4444]/30 text-[#f87171]"
                          : barberOccupancy >= 40
                          ? "bg-[#f59e0b]/15 border-[#f59e0b]/30 text-[#fbbf24]"
                          : "bg-[#22c55e]/15 border-[#22c55e]/30 text-[#22c55e]"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span>{barberOccupancy}%</span>
                    </span>
                    <span className="text-[10px] text-[#9c8f7e]">
                      ({barberApts.length})
                    </span>
                  </div>
                </div>
              </div>

              {/* Stacked Bottom: Dedicated Scrubbable Track */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#9c8f7e] px-1">
                  <span className="flex items-center gap-1 font-medium">
                    <span className="material-symbols-outlined text-[14px] text-[#f3be65]">
                      swipe
                    </span>
                    <span>Desliza para ver la jornada</span>
                  </span>
                  <span className="text-[10px] font-mono text-[#f3be65]">
                    {shift.shiftStart} a {shift.shiftEnd}
                  </span>
                </div>

                {/* Horizontal Scrollable Track Container */}
                <div className="overflow-x-auto scrollbar-thin pb-2 rounded-xl border border-[#4f4537]/25 bg-[#1b1b1d]/70 p-2">
                  <div className="min-w-[660px] space-y-2 relative pt-6">
                    {/* Live 24h Time Marker for Mobile */}
                    {isCurrentTimeInRange && (
                      <div
                        className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
                        style={{
                          left: `${currentTimePercentage}%`,
                        }}
                      >
                        <div className="absolute top-0.5 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#f3be65] text-[#241700] text-[9px] font-bold font-mono shadow-[0_1px_6px_rgba(243,190,101,0.6)] z-30 leading-none whitespace-nowrap flex items-center gap-1 border border-[#ffe099]">
                          <span className="w-1 h-1 rounded-full bg-[#c2410c] animate-pulse" />
                          <span>{currentFormattedTime}</span>
                        </div>
                        <div className="w-[2px] h-full bg-[#f3be65] shadow-[0_0_8px_rgba(243,190,101,0.9)]" />
                      </div>
                    )}

                    {/* Mobile Mini Hour Ruler */}
                    <div className="relative h-6 border-b border-[#4f4537]/25 select-none mb-1">
                      {rulerHours.map((hour, idx) => {
                        const pct = getPositionPercentage(hour * 60);
                        const isFirst = idx === 0;
                        const isLast = idx === rulerHours.length - 1;

                        return (
                          <div
                            key={hour}
                            className={`absolute bottom-0 flex flex-col pointer-events-none ${
                              isFirst
                                ? "items-start left-0"
                                : isLast
                                ? "items-end right-0"
                                : "items-center -translate-x-1/2"
                            }`}
                            style={!isFirst && !isLast ? { left: `${pct}%` } : undefined}
                          >
                            <span className="text-[10px] font-mono text-[#9c8f7e] leading-none mb-0.5">
                              {formatHourString(hour)}
                            </span>
                            <span className="w-px h-1 bg-[#4f4537]/50" />
                          </div>
                        );
                      })}
                    </div>

                    {/* Timeline Track */}
                    <div
                      onClick={(e) => handleTrackClick(e, barber.id)}
                      className="h-14 relative rounded-xl bg-[#1b1b1d] border border-[#4f4537]/20 overflow-hidden cursor-crosshair"
                      title={`Toca para agendar con ${barber.name}`}
                    >
                      {/* Grid Lines */}
                      <div
                        className="absolute inset-0 grid pointer-events-none"
                        style={{
                          gridTemplateColumns: `repeat(${totalHours}, minmax(0, 1fr))`,
                        }}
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

                      {/* Shift Highlight */}
                      <div
                        className="absolute top-0 bottom-0 border-x border-[#f3be65]/35 bg-[#f3be65]/[0.06] pointer-events-none"
                        style={{
                          left: `${shiftLeftPct}%`,
                          width: `${shiftWidthPct}%`,
                        }}
                      >
                        <div className="h-full border-t-2 border-t-[#f3be65]/40" />
                      </div>

                      {/* Appointments */}
                      {barberApts.map((apt) => {
                        const aptStartMin = getMinutesFromHourString(apt.time);
                        const aptDurationMin = 45;
                        const aptEndMin = aptStartMin + aptDurationMin;

                        const leftPct = getPositionPercentage(aptStartMin);
                        const widthPct = Math.max(
                          4,
                          getPositionPercentage(aptEndMin) - leftPct
                        );

                        const isInProgress = apt.status === "in_progress";
                        const isCompleted = apt.status === "completed";
                        const isCancelled = apt.status === "cancelled";

                        const isOngoing =
                          isInProgress ||
                          (isViewingToday &&
                            currentTimeMinutes >= aptStartMin &&
                            currentTimeMinutes <= aptEndMin &&
                            !isCompleted &&
                            !isCancelled);

                        const blockColor = isInProgress
                          ? "bg-[#f3be65]/35 border-[#f3be65] text-[#f3be65] shadow-[0_0_14px_rgba(243,190,101,0.4)] ring-1 ring-[#f3be65]/80"
                          : isCompleted
                          ? "bg-[#22c55e]/20 border-[#22c55e]/50 text-[#4ade80] hover:bg-[#22c55e]/30"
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
                            className={`absolute top-1.5 bottom-1.5 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium overflow-hidden transition-all hover:z-30 cursor-pointer flex flex-col justify-center min-w-[50px] ${blockColor} ${
                              isOngoing ? "ring-2 ring-[#f3be65] animate-pulse" : ""
                            }`}
                            style={{
                              left: `${leftPct}%`,
                              width: `${widthPct}%`,
                            }}
                            title={`${apt.time} • ${apt.clientName} (${apt.serviceName})`}
                          >
                            <div className="font-mono text-[9px] font-bold text-[#f3be65] leading-none flex items-center gap-1">
                              {isOngoing && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping shrink-0" />
                              )}
                              <span>{apt.time}</span>
                            </div>
                            <div className="text-[10px] font-semibold text-[#e5e1e4] truncate leading-tight mt-0.5">
                              {apt.clientName.split(" ")[0]}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Navigation & Tip */}
      <div className="pt-3 border-t border-[#4f4537]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#9c8f7e]">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
            touch_app
          </span>
          <span>
            <strong className="text-[#e5e1e4]">Interacción inteligente:</strong> Toca cualquier cita para ver su ficha o WhatsApp; toca un espacio libre para agendar de inmediato.
          </span>
        </div>

        {!hideHeaderNav && (
          <Link
            href="/admin/agenda"
            className="text-xs text-[#f3be65] hover:text-[#ffb77b] hover:underline flex items-center gap-1 font-semibold self-start sm:self-auto"
          >
            <span>Ir a Agenda Completa</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        )}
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
