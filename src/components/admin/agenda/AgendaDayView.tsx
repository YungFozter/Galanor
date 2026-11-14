"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { AGENDA_TIME_SLOTS, formatDateISO, getStatusStyle, getAppointmentDelay } from "./agendaUtils";

interface AgendaDayViewProps {
  currentDate: Date;
  barbers: Barber[];
  appointments: Appointment[];
  selectedBarberId: string;
  onSelectAppointment: (appointment: Appointment) => void;
  onSlotClick: (slot: { dateStr: string; time: string; barberId: string }) => void;
}

export function AgendaDayView({
  currentDate,
  barbers,
  appointments,
  selectedBarberId,
  onSelectAppointment,
  onSlotClick,
}: AgendaDayViewProps) {
  const currentDateStr = formatDateISO(currentDate);
  const isToday = currentDateStr === formatDateISO(new Date());

  // Track live minutes for current time red line
  const [currentMinutes, setCurrentMinutes] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentMinutes(now.getHours() * 60 + now.getMinutes());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const displayedBarbers =
    selectedBarberId === "all"
      ? barbers
      : barbers.filter((b) => b.id === selectedBarberId);

  // Group appointments by barberId and time slot
  // Match appointments for current day
  const dayAppointments = appointments.filter((a) => a.date === currentDateStr);

  // Calculate position percentage for current time line (from 08:00 to 21:00 = 13 hours = 780 minutes)
  const dayStartMinutes = 8 * 60;
  const dayEndMinutes = 21 * 60;
  const totalDayMinutes = dayEndMinutes - dayStartMinutes;
  const isCurrentTimeInDay =
    currentMinutes >= dayStartMinutes && currentMinutes <= dayEndMinutes;
  const currentTimePercentage = Math.max(
    0,
    Math.min(100, ((currentMinutes - dayStartMinutes) / totalDayMinutes) * 100)
  );

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden shadow-lg">
      {/* Top Banner if No Barbers */}
      {displayedBarbers.length === 0 ? (
        <div className="p-12 text-center text-[#9c8f7e]">
          No hay barberos registrados o seleccionados para mostrar.
        </div>
      ) : (
        <div className="overflow-x-auto scrollbar-thin">
          <div
            className="min-w-[640px] md:min-w-[800px]"
            style={{
              display: "grid",
              gridTemplateColumns: `80px repeat(${displayedBarbers.length}, minmax(220px, 1fr))`,
            }}
          >
            {/* Header: Top-Left Empty Corner */}
            <div className="p-3 bg-[#131315] border-b border-r border-[#4f4537]/30 flex items-center justify-center sticky left-0 z-20">
              <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                schedule
              </span>
            </div>

            {/* Header: Barber Columns */}
            {displayedBarbers.map((barber) => {
              const barberApts = dayAppointments.filter(
                (a) => a.barberId === barber.id && a.status !== "cancelled"
              );
              const barberRevenue = barberApts.reduce(
                (sum, a) => sum + (Number(a.price) || 0),
                0
              );

              return (
                <div
                  key={barber.id}
                  className="p-3 bg-[#131315] border-b border-r border-[#4f4537]/30 flex items-center justify-between gap-3 sticky top-0 z-10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#201f21] border border-[#4f4537]/40 shrink-0">
                      {barber.avatar && !avatarErrors[barber.id] ? (
                        <Image
                          src={barber.avatar}
                          alt={barber.name}
                          fill
                          sizes="36px"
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
                      <h3 className="text-xs sm:text-sm font-semibold text-[#e5e1e4] truncate">
                        {barber.name}
                      </h3>
                      <p className="text-[10px] text-[#9c8f7e] truncate">
                        {barber.role.split("&")[0].trim()}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-[#f3be65] block">
                      {formatPrice(barberRevenue)}
                    </span>
                    <span className="text-[10px] text-[#9c8f7e]">
                      {barberApts.length} turnos
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Time Rows and Grid Slots */}
            {AGENDA_TIME_SLOTS.map((slotTime) => {
              return (
                <React.Fragment key={slotTime}>
                  {/* Left Column: Time Slot Label */}
                  <div className="p-2 sm:p-3 bg-[#131315]/80 border-b border-r border-[#4f4537]/20 flex items-start justify-center sticky left-0 z-10">
                    <span className="font-mono text-xs font-bold text-[#9c8f7e]">
                      {slotTime}
                    </span>
                  </div>

                  {/* Barber Slots for this Time */}
                  {displayedBarbers.map((barber) => {
                    const slotApts = dayAppointments.filter(
                      (a) => a.barberId === barber.id && a.time === slotTime
                    );

                    if (slotApts.length > 0) {
                      return (
                        <div
                          key={`${barber.id}-${slotTime}`}
                          className="p-1.5 sm:p-2 border-b border-r border-[#4f4537]/20 flex flex-col gap-1.5 bg-[#171719]/40 relative group/slot min-h-[64px]"
                        >
                          {slotApts.length > 1 && (
                            <div className="flex items-center justify-between px-2 py-0.5 rounded-lg bg-[#f59e0b]/15 text-[#fbbf24] border border-[#f59e0b]/30 text-[10px] font-semibold animate-pulse">
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-[12px]">warning</span>
                                <span>Sobreturno ({slotApts.length})</span>
                              </span>
                              <span className="font-mono text-[9px]">Mismo horario</span>
                            </div>
                          )}

                          {slotApts.map((apt) => {
                            const isBlock = apt.clientName.startsWith("[BLOQUEO]");
                            if (isBlock) {
                              const blockTitle = apt.clientName.replace("[BLOQUEO]", "").trim();
                              return (
                                <div
                                  key={apt.id}
                                  onClick={() => onSelectAppointment(apt)}
                                  className="p-2 sm:p-2.5 rounded-xl border border-dashed border-[#f59e0b]/40 bg-[#f59e0b]/[0.08] hover:bg-[#f59e0b]/[0.15] cursor-pointer transition-all relative group"
                                  title="Horario bloqueado: Clic para ver o liberar"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[17px] text-[#f3be65] shrink-0">
                                      event_busy
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <span className="text-xs font-bold text-[#f3be65] truncate block">
                                        {blockTitle}
                                      </span>
                                      <span className="text-[10px] text-[#9c8f7e] truncate block">
                                        {apt.notes || "Horario inhabilitado"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            const style = getStatusStyle(apt.status);
                            const delayInfo = getAppointmentDelay(apt.time, apt.date, apt.status, true);
                            const isOverdue = delayInfo.isDelayed;

                            const originBadge = apt.origin === "walkin"
                              ? { label: "Presencial", icon: "⚡", bg: "bg-[#f59e0b]/15 text-[#fbbf24] border-[#f59e0b]/30" }
                              : apt.origin === "phone"
                              ? { label: "Llamada", icon: "📞", bg: "bg-[#38bdf8]/15 text-[#38bdf8] border-[#38bdf8]/30" }
                              : { label: "Cita Web", icon: "🌐", bg: "bg-[#0284c7]/15 text-[#38bdf8] border-[#0284c7]/30" };

                            return (
                              <div
                                key={apt.id}
                                onClick={() => onSelectAppointment(apt)}
                                className={`p-2.5 rounded-xl border border-[#4f4537]/25 cursor-pointer transition-all hover:brightness-110 relative group ${
                                  isOverdue
                                    ? "bg-[#ef4444]/[0.08] hover:bg-[#ef4444]/[0.12] border-[#ef4444]/40"
                                    : apt.status === "in_progress"
                                    ? "bg-[#f3be65]/[0.08] hover:bg-[#f3be65]/[0.12] ring-1 ring-[#f3be65]/40 border-[#f3be65]/40"
                                    : style.bg
                                }`}
                              >
                                {/* Left Accent Bar */}
                                <div
                                  className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${
                                    isOverdue
                                      ? "bg-[#ef4444] animate-pulse"
                                      : apt.status === "in_progress"
                                      ? "bg-[#f3be65]"
                                      : style.dot
                                  }`}
                                />

                                <div className="flex items-start justify-between gap-1.5 pl-1.5">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-xs font-bold text-[#e5e1e4] block truncate group-hover:text-[#f3be65] transition-colors">
                                        {apt.clientName}
                                      </span>
                                      <span
                                        className={`inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-md font-semibold border ${originBadge.bg}`}
                                        title={`Canal de origen: ${originBadge.label}`}
                                      >
                                        <span>{originBadge.icon}</span>
                                        <span className="hidden sm:inline">{originBadge.label}</span>
                                      </span>
                                    </div>
                                    <span className="text-[11px] text-[#d3c4b2] block truncate mt-0.5">
                                      {apt.serviceName || "Servicio"}
                                    </span>
                                    <span className="text-[10px] text-[#9c8f7e] block mt-0.5">
                                      {apt.clientPhone}
                                    </span>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="font-mono text-xs font-bold text-[#f3be65] block">
                                      {formatPrice(apt.price)}
                                    </span>
                                    <div className="flex flex-col items-end gap-1 mt-1">
                                      {isOverdue && (
                                        <span
                                          className="text-[9px] px-1.5 py-0.5 rounded-md font-bold bg-[#ef4444]/25 text-[#f87171] border border-[#ef4444]/40 animate-pulse"
                                          title={`Atrasado por ${delayInfo.label}`}
                                        >
                                          ⏱ {delayInfo.label}
                                        </span>
                                      )}
                                      <span
                                        className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold border inline-flex items-center gap-1 ${
                                          isOverdue
                                            ? "bg-[#ef4444]/20 text-[#f87171] border-[#ef4444]/40"
                                            : `${style.text} ${style.border}`
                                        }`}
                                      >
                                        {apt.status === "in_progress" && (
                                          <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping" />
                                        )}
                                        <span>{style.label}</span>
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {apt.notes && (
                                  <div className="mt-1.5 text-[10px] text-[#9c8f7e] italic truncate pl-1.5 border-t border-[#4f4537]/20 pt-1">
                                    💬 {apt.notes}
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Quick Add Extra Slot Button on Hover */}
                          <button
                            onClick={() =>
                              onSlotClick({
                                dateStr: currentDateStr,
                                time: slotTime,
                                barberId: barber.id,
                              })
                            }
                            className="opacity-0 group-hover/slot:opacity-100 transition-opacity py-1 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[10px] text-[#9c8f7e] hover:text-[#f3be65] flex items-center justify-center gap-1 cursor-pointer border border-[#4f4537]/30"
                            title="Añadir sobreturno en este mismo horario"
                          >
                            <span className="material-symbols-outlined text-[13px]">add</span>
                            <span>Sobreturno</span>
                          </button>
                        </div>
                      );
                    }

                    // Empty Slot
                    return (
                      <div
                        key={`${barber.id}-${slotTime}`}
                        onClick={() =>
                          onSlotClick({
                            dateStr: currentDateStr,
                            time: slotTime,
                            barberId: barber.id,
                          })
                        }
                        className="p-2.5 sm:p-3 border-b border-r border-[#4f4537]/20 hover:bg-[#201f21]/60 cursor-pointer transition-all flex items-center justify-center group relative min-h-[58px]"
                      >
                        <span className="text-[11px] text-transparent group-hover:text-[#f3be65] font-medium flex items-center gap-1 transition-all">
                          <span className="material-symbols-outlined text-[14px]">add</span>
                          <span>Reservar</span>
                        </span>
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Realtime Current Time Line Overlay (Only shown if viewing Today) */}
      {isToday && isCurrentTimeInDay && (
        <div className="p-3 bg-[#131315] border-t border-[#4f4537]/30 flex items-center justify-between text-xs text-[#9c8f7e]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#ef4444] animate-ping" />
            <span className="text-[#ef4444] font-semibold">Jornada Activa en Vivo</span>
          </div>
          <span className="font-mono text-[#e5e1e4]">
            Progreso horario del día: {Math.round(currentTimePercentage)}%
          </span>
        </div>
      )}
    </div>
  );
}

