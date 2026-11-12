"use client";

import React from "react";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import {
  getMonthCalendarWeeks,
  getStatusStyle,
} from "./agendaUtils";

interface AgendaMonthViewProps {
  currentDate: Date;
  barbers: Barber[];
  appointments: Appointment[];
  selectedBarberId: string;
  onSelectAppointment: (appointment: Appointment) => void;
  onSelectDay: (date: Date) => void;
  onSlotClick: (slot: { dateStr: string; time: string; barberId: string }) => void;
}

const WEEKDAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function AgendaMonthView({
  currentDate,
  barbers,
  appointments,
  selectedBarberId,
  onSelectAppointment,
  onSelectDay,
  onSlotClick,
}: AgendaMonthViewProps) {
  const weeks = getMonthCalendarWeeks(currentDate);

  const filteredAppointments =
    selectedBarberId === "all"
      ? appointments
      : appointments.filter((a) => a.barberId === selectedBarberId);

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden shadow-lg">
      {/* Month Days Header Bar */}
      <div className="grid grid-cols-7 bg-[#131315] border-b border-[#4f4537]/30 text-center py-2.5">
        {WEEKDAY_NAMES.map((name) => (
          <span
            key={name}
            className="text-xs uppercase tracking-wider font-semibold text-[#9c8f7e]"
          >
            {name}
          </span>
        ))}
      </div>

      {/* Calendar Grid Matrix */}
      <div className="grid grid-cols-7 divide-x divide-y divide-[#4f4537]/20">
        {weeks.flatMap((week) =>
          week.map((cell) => {
            const dayApts = filteredAppointments
              .filter((a) => a.date === cell.dateStr)
              .sort((a, b) => a.time.localeCompare(b.time));

            const dayRevenue = dayApts
              .filter((a) => a.status !== "cancelled")
              .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

            return (
              <div
                key={cell.dateStr}
                className={`min-h-[110px] sm:min-h-[135px] p-2 flex flex-col justify-between transition-colors relative group ${
                  cell.isCurrentMonth
                    ? "bg-[#1b1b1d] hover:bg-[#201f21]/70"
                    : "bg-[#151517]/50 opacity-40 hover:opacity-70"
                } ${cell.isToday ? "ring-1 ring-inset ring-[#f3be65]" : ""}`}
              >
                {/* Cell Header: Day Number & Count */}
                <div className="flex items-center justify-between">
                  <div
                    onClick={() => onSelectDay(cell.date)}
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold cursor-pointer transition-all ${
                      cell.isToday
                        ? "bg-[#f3be65] text-[#432c00]"
                        : "text-[#e5e1e4] group-hover:text-[#f3be65]"
                    }`}
                  >
                    {cell.dayNumber}
                  </div>

                  {dayApts.length > 0 && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-mono text-[#f3be65] hidden sm:inline">
                        {formatPrice(dayRevenue)}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#201f21] text-[#9c8f7e] font-bold border border-[#4f4537]/30">
                        {dayApts.length}
                      </span>
                    </div>
                  )}
                </div>

                {/* Cell Content: Appointment Pills */}
                <div className="space-y-1 my-1 flex-1 overflow-hidden">
                  {dayApts.slice(0, 3).map((apt) => {
                    const style = getStatusStyle(apt.status);
                    const originIcon =
                      apt.origin === "walkin" ? "⚡" : apt.origin === "phone" ? "📞" : "🌐";

                    return (
                      <div
                        key={apt.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAppointment(apt);
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 truncate cursor-pointer transition-all hover:scale-[1.02] border ${style.bg} ${style.border}`}
                        title={`${apt.time} - ${apt.clientName} (${apt.serviceName || "Servicio"})`}
                      >
                        <span className="text-[9px] shrink-0" title={`Canal: ${apt.origin || "web"}`}>
                          {originIcon}
                        </span>
                        <span className="font-mono text-[9px] font-bold text-[#e5e1e4]">
                          {apt.time}
                        </span>
                        <span className="truncate text-[#d3c4b2]">
                          {apt.clientName.split(" ")[0]}
                        </span>
                      </div>
                    );
                  })}

                  {dayApts.length > 3 && (
                    <div
                      onClick={() => onSelectDay(cell.date)}
                      className="text-[9px] text-[#f3be65] hover:underline cursor-pointer font-semibold pl-1"
                    >
                      +{dayApts.length - 3} más
                    </div>
                  )}
                </div>

                {/* Hover Quick Add Plus */}
                <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() =>
                      onSlotClick({
                        dateStr: cell.dateStr,
                        time: "10:00",
                        barberId:
                          selectedBarberId !== "all"
                            ? selectedBarberId
                            : barbers[0]?.id || "",
                      })
                    }
                    className="w-5 h-5 rounded bg-[#201f21] hover:bg-[#f3be65] text-[#9c8f7e] hover:text-[#432c00] flex items-center justify-center transition-colors"
                    title="Reservar en este día"
                  >
                    <span className="material-symbols-outlined text-[13px]">add</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

