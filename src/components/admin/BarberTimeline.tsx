"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Barber, Appointment } from "@/types/models";
import { formatPrice } from "@/lib/utils";

interface BarberTimelineProps {
  barbers: Barber[];
  appointments: Appointment[];
}

interface BarberShift {
  shiftStart: string; // "09:00"
  shiftEnd: string;   // "18:30"
}

const DEFAULT_SHIFTS: Record<string, BarberShift> = {
  "barb-1": { shiftStart: "09:00", shiftEnd: "18:30" }, // Matías
  "barb-2": { shiftStart: "10:00", shiftEnd: "19:30" }, // Lucas
  "barb-3": { shiftStart: "14:00", shiftEnd: "22:00" }, // Sebastián
};

export default function BarberTimeline({ barbers, appointments }: BarberTimelineProps) {
  const [selectedBarberId, setSelectedBarberId] = useState<string>("all");
  const [is24hMode, setIs24hMode] = useState<boolean>(false);
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState<number>(0);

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

  // Determine hours range
  const startHour = is24hMode ? 0 : 8;
  const endHour = is24hMode ? 23 : 21;
  const totalHours = endHour - startHour + 1;
  const hoursArray = Array.from({ length: totalHours }, (_, i) => startHour + i);

  // Filter barbers to display
  const displayedBarbers =
    selectedBarberId === "all"
      ? barbers
      : barbers.filter((b) => b.id === selectedBarberId);

  // Helpers to calculate position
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
    currentTimeMinutes >= rangeStartMinutes && currentTimeMinutes <= rangeEndMinutes;
  const currentTimePercentage = getPositionPercentage(currentTimeMinutes);

  const formatHourString = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 space-y-6">
      {/* Top Header: Title, Barber Filter & 24h Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#4f4537]/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[22px]">
              view_timeline
            </span>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4]">
              Cronograma Horario de la Jornada
            </h3>
          </div>
          <p className="text-xs text-[#9c8f7e] mt-0.5">
            Mapeo continuo de turnos de trabajo y citas programadas por barbero
          </p>
        </div>

        {/* Controls: Barber Selectors & 24h Mode Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Barber Selectors */}
          <div className="inline-flex p-1 bg-[#201f21] rounded-xl border border-[#4f4537]/20 flex-wrap">
            <button
              onClick={() => setSelectedBarberId("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedBarberId === "all"
                  ? "bg-[#2a2a2c] text-[#f3be65] font-semibold shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              Todo el Salón
            </button>
            {barbers.map((barber) => (
              <button
                key={barber.id}
                onClick={() => setSelectedBarberId(barber.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  selectedBarberId === barber.id
                    ? "bg-[#2a2a2c] text-[#f3be65] font-semibold shadow-sm"
                    : "text-[#9c8f7e] hover:text-[#e5e1e4]"
                }`}
              >
                <img
                  src={barber.avatar}
                  alt={barber.name}
                  className="w-3.5 h-3.5 rounded-full object-cover"
                />
                <span>{barber.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>

          {/* 24h vs Salon Hours Toggle */}
          <button
            onClick={() => setIs24hMode(!is24hMode)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 ${
              is24hMode
                ? "bg-[#f3be65]/15 text-[#f3be65] border-[#f3be65]/40 font-semibold"
                : "bg-[#201f21] text-[#9c8f7e] hover:text-[#e5e1e4] border-[#4f4537]/25"
            }`}
            title="Alternar entre horario comercial (08:00 - 22:00) y vista 24 horas"
          >
            <span className="material-symbols-outlined text-[16px]">schedule</span>
            <span>{is24hMode ? "Modo 24 Horas" : "Horario Salón (08-22h)"}</span>
          </button>
        </div>
      </div>

      {/* Legend & Current Time Summary */}
      <div className="flex items-center justify-between text-xs text-[#9c8f7e] flex-wrap gap-2 px-1">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#f59e0b]"></span>
            <span>Cita Pendiente</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#22c55e]"></span>
            <span>Cita Atendida</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#ef4444]"></span>
            <span>Cancelada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded border border-[#f3be65]/50 bg-[#f3be65]/10"></span>
            <span>Franja de Turno Activo</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#f3be65] animate-ping"></span>
          <span className="font-mono text-[#f3be65]">
            Hora actual: {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>

      {/* Main Timeline Grid Container (Responsive with horizontal scroll on small screens) */}
      <div className="overflow-x-auto pb-4">
        <div className="min-w-[760px] space-y-4">
          {/* Timeline Hours Header */}
          <div className="flex items-center">
            {/* Left Column Spacer for Barber info */}
            <div className="w-48 flex-shrink-0 text-xs font-semibold uppercase tracking-wider text-[#9c8f7e]">
              Barbero & Puesto
            </div>

            {/* Hours Header Grid */}
            <div className="flex-1 grid relative text-center" style={{ gridTemplateColumns: `repeat(${totalHours}, minmax(0, 1fr))` }}>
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

          {/* Barber Rows */}
          <div className="space-y-3 relative">
            {/* Real-time Vertical Indicator Line across all rows */}
            {isCurrentTimeInRange && (
              <div
                className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
                style={{
                  left: `calc(12rem + (100% - 12rem) * ${currentTimePercentage / 100})`,
                }}
              >
                <div className="w-0.5 h-full bg-[#f3be65] shadow-[0_0_8px_rgba(243,190,101,0.8)]"></div>
                <div className="absolute -top-3 px-1.5 py-0.5 rounded-full bg-[#f3be65] text-[#432c00] text-[9px] font-bold font-mono tracking-tighter">
                  Ahora
                </div>
              </div>
            )}

            {displayedBarbers.map((barber, bIdx) => {
              const shift = DEFAULT_SHIFTS[barber.id] || { shiftStart: "10:00", shiftEnd: "19:00" };
              const shiftStartMin = getMinutesFromHourString(shift.shiftStart);
              const shiftEndMin = getMinutesFromHourString(shift.shiftEnd);

              const shiftLeftPct = getPositionPercentage(shiftStartMin);
              const shiftRightPct = getPositionPercentage(shiftEndMin);
              const shiftWidthPct = Math.max(0, shiftRightPct - shiftLeftPct);

              // Get barber's appointments for today
              const barberApts = appointments.filter((a) => a.barberId === barber.id);

              return (
                <div
                  key={barber.id}
                  className="flex items-center rounded-xl bg-[#131315]/80 border border-[#4f4537]/20 hover:border-[#4f4537]/40 transition-colors p-2"
                >
                  {/* Left Column: Barber Profile & Chair */}
                  <div className="w-48 flex-shrink-0 flex items-center gap-3 pr-3">
                    <img
                      src={barber.avatar}
                      alt={barber.name}
                      className="w-9 h-9 rounded-full object-cover border border-[#4f4537]/40"
                    />
                    <div className="truncate">
                      <h4 className="text-xs font-semibold text-[#e5e1e4] truncate">
                        {barber.name}
                      </h4>
                      <div className="text-[10px] text-[#f3be65] font-mono mt-0.5">
                        Turno: {shift.shiftStart} - {shift.shiftEnd}
                      </div>
                    </div>
                  </div>

                  {/* Right Track: Shift Background + Hours Grid + Appointment Blocks */}
                  <div className="flex-1 h-14 relative rounded-lg bg-[#1b1b1d] border border-[#4f4537]/15 overflow-hidden">
                    {/* Hour Vertical Grid Lines */}
                    <div
                      className="absolute inset-0 grid"
                      style={{ gridTemplateColumns: `repeat(${totalHours}, minmax(0, 1fr))` }}
                    >
                      {hoursArray.map((hour, idx) => (
                        <div
                          key={hour}
                          className={`h-full border-r border-[#4f4537]/10 ${
                            idx % 2 === 0 ? "bg-[#201f21]/20" : ""
                          }`}
                        />
                      ))}
                    </div>

                    {/* Shift Window Highlight */}
                    <div
                      className="absolute top-0 bottom-0 border-x border-[#f3be65]/30 bg-[#f3be65]/5 pointer-events-none"
                      style={{
                        left: `${shiftLeftPct}%`,
                        width: `${shiftWidthPct}%`,
                      }}
                      title={`Turno laboral de ${barber.name}: ${shift.shiftStart} a ${shift.shiftEnd}`}
                    >
                      <div className="h-full border-t-2 border-t-[#f3be65]/30"></div>
                    </div>

                    {/* Appointments Placed along timeline */}
                    {barberApts.map((apt) => {
                      const aptStartMin = getMinutesFromHourString(apt.time);
                      // Estimate 45 min duration per service if not set
                      const aptDurationMin = 45;
                      const aptEndMin = aptStartMin + aptDurationMin;

                      const leftPct = getPositionPercentage(aptStartMin);
                      const widthPct = Math.max(3.5, getPositionPercentage(aptEndMin) - leftPct);

                      const isPending = apt.status === "confirmed" || apt.status === "pending";
                      const isCompleted = apt.status === "completed";
                      const isCancelled = apt.status === "cancelled";

                      const blockColor = isPending
                        ? "bg-[#f59e0b]/25 border-[#f59e0b]/50 text-[#f59e0b] shadow-[0_0_8px_rgba(245,158,11,0.2)]"
                        : isCompleted
                        ? "bg-[#22c55e]/25 border-[#22c55e]/50 text-[#22c55e]"
                        : "bg-[#ef4444]/25 border-[#ef4444]/50 text-[#f87171] opacity-60";

                      return (
                        <div
                          key={apt.id}
                          className={`absolute top-1.5 bottom-1.5 rounded-lg border px-2 py-1 text-[10px] font-medium overflow-hidden transition-all hover:z-30 hover:scale-105 cursor-pointer flex flex-col justify-center ${blockColor}`}
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                          title={`${apt.time} - ${apt.clientName} (${apt.serviceName}) • ${formatPrice(apt.price)} [${apt.status}]`}
                        >
                          <div className="font-bold truncate leading-tight text-white/90">
                            {apt.time} {apt.clientName.split(" ")[0]}
                          </div>
                          <div className="text-[9px] truncate opacity-90 hidden sm:block">
                            {apt.serviceName}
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

      {/* Quick Action Footer: Click empty slot hint */}
      <div className="pt-2 border-t border-[#4f4537]/20 flex items-center justify-between text-xs text-[#9c8f7e] flex-wrap gap-2">
        <span>
          💡 <span className="text-[#d3c4b2]">Tip:</span> Las franjas sombreadas indican el turno activo de cada barbero; los espacios libres entre bloques son cupos disponibles para atención express.
        </span>

        <Link
          href="/admin/agenda?nueva=1"
          className="text-xs text-[#f3be65] hover:text-[#ffb77b] hover:underline flex items-center gap-1 font-semibold"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Agendar nuevo turno</span>
        </Link>
      </div>
    </div>
  );
}

