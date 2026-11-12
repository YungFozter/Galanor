"use client";

import React from "react";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import {
  getWeekDays,
  formatDateISO,
  getStatusStyle,
  getAppointmentDelay,
} from "./agendaUtils";

interface AgendaWeekViewProps {
  currentDate: Date;
  barbers: Barber[];
  appointments: Appointment[];
  selectedBarberId: string;
  onSelectAppointment: (appointment: Appointment) => void;
  onSlotClick: (slot: { dateStr: string; time: string; barberId: string }) => void;
  onSelectDay?: (date: Date) => void;
}

const SPANISH_WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function AgendaWeekView({
  currentDate,
  barbers,
  appointments,
  selectedBarberId,
  onSelectAppointment,
  onSlotClick,
  onSelectDay,
}: AgendaWeekViewProps) {
  const weekDays = getWeekDays(currentDate);
  const todayStr = formatDateISO(new Date());

  const filteredAppointments =
    selectedBarberId === "all"
      ? appointments
      : appointments.filter((a) => a.barberId === selectedBarberId);

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden shadow-lg">
      <div className="overflow-x-auto scrollbar-thin">
        <div className="grid grid-cols-7 min-w-[900px] divide-x divide-[#4f4537]/20">
          {weekDays.map((day) => {
            const dateStr = formatDateISO(day);
            const isToday = dateStr === todayStr;
            const dayAppointments = filteredAppointments
              .filter((a) => a.date === dateStr)
              .sort((a, b) => a.time.localeCompare(b.time));

            const dayRevenue = dayAppointments
              .filter((a) => a.status !== "cancelled")
              .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

            return (
              <div
                key={dateStr}
                className={`flex flex-col min-h-[580px] bg-[#1b1b1d] ${
                  isToday ? "bg-[#f3be65]/[0.02]" : ""
                }`}
              >
                {/* Day Header */}
                <div
                  onClick={() => onSelectDay && onSelectDay(day)}
                  className={`p-3 border-b border-[#4f4537]/20 text-center flex flex-col items-center justify-between gap-1 sticky top-0 z-10 cursor-pointer group hover:bg-[#201f21] transition-colors ${
                    isToday
                      ? "bg-[#201f21] border-b-2 border-b-[#f3be65]"
                      : "bg-[#131315]"
                  }`}
                  title="Toca para ver la jornada de este día en detalle"
                >
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#9c8f7e] group-hover:text-[#f3be65] transition-colors">
                    {SPANISH_WEEKDAYS[day.getDay()]}
                  </span>

                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-transform group-hover:scale-105 ${
                      isToday
                        ? "bg-[#f3be65] text-[#432c00] shadow-md shadow-[#f3be65]/30"
                        : "text-[#e5e1e4]"
                    }`}
                  >
                    {day.getDate()}
                  </div>

                  <div className="flex items-center justify-between w-full text-[10px] text-[#9c8f7e] mt-1 pt-1 border-t border-[#4f4537]/20">
                    <span>{dayAppointments.length} citas</span>
                    <span className="font-mono text-[#f3be65] font-semibold">
                      {formatPrice(dayRevenue)}
                    </span>
                  </div>
                </div>

                {/* Day Appointments List */}
                <div className="p-2 space-y-2 flex-1 overflow-y-auto">
                  {dayAppointments.length === 0 ? (
                    <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center p-3 text-[#9c8f7e] text-xs">
                      <span className="material-symbols-outlined text-[24px] opacity-40 mb-1">
                        event_busy
                      </span>
                      <p className="text-[11px]">Sin turnos</p>
                      <button
                        onClick={() =>
                          onSlotClick({
                            dateStr,
                            time: "10:00",
                            barberId:
                              selectedBarberId !== "all"
                                ? selectedBarberId
                                : barbers[0]?.id || "",
                          })
                        }
                        className="mt-2 text-[10px] text-[#f3be65] hover:underline flex items-center gap-0.5"
                      >
                        <span className="material-symbols-outlined text-[12px]">add</span>
                        <span>Agendar</span>
                      </button>
                    </div>
                  ) : (
                    dayAppointments.map((apt) => {
                      const style = getStatusStyle(apt.status);
                      const delayInfo = getAppointmentDelay(apt.time, apt.date, apt.status, true);
                      const isOverdue = delayInfo.isDelayed;

                      const originBadge =
                        apt.origin === "walkin"
                          ? { icon: "⚡", label: "Presencial", color: "text-[#fbbf24]" }
                          : apt.origin === "phone"
                          ? { icon: "📞", label: "Llamada", color: "text-[#38bdf8]" }
                          : { icon: "🌐", label: "Web", color: "text-[#38bdf8]" };

                      return (
                        <div
                          key={apt.id}
                          onClick={() => onSelectAppointment(apt)}
                          className={`p-2.5 rounded-xl border border-[#4f4537]/30 hover:border-[#f3be65]/50 bg-[#201f21] hover:bg-[#252427] cursor-pointer transition-all space-y-1.5 shadow-sm group relative overflow-hidden ${
                            isOverdue
                              ? "border-[#ef4444]/40 bg-[#ef4444]/[0.05]"
                              : apt.status === "in_progress"
                              ? "border-[#f3be65]/40 bg-[#f3be65]/[0.05] ring-1 ring-[#f3be65]/30"
                              : ""
                          }`}
                        >
                          <div
                            className={`absolute left-0 top-0 bottom-0 w-1 ${
                              isOverdue
                                ? "bg-[#ef4444] animate-pulse"
                                : apt.status === "in_progress"
                                ? "bg-[#f3be65]"
                                : style.dot
                            }`}
                          />

                          <div className="flex items-center justify-between pl-1 gap-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-bold text-[#f3be65] bg-[#131315] px-1.5 py-0.5 rounded">
                                {apt.time}
                              </span>
                              <span
                                className={`text-[10px] ${originBadge.color}`}
                                title={`Origen: ${originBadge.label}`}
                              >
                                {originBadge.icon}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              {isOverdue && (
                                <span className="text-[8px] font-bold px-1 rounded bg-[#ef4444]/20 text-[#f87171] border border-[#ef4444]/40 animate-pulse">
                                  {delayInfo.label}
                                </span>
                              )}
                              <span
                                className={`text-[9px] px-1.5 py-0.2 rounded-full font-semibold ${style.text}`}
                              >
                                {style.label}
                              </span>
                            </div>
                          </div>

                          <div className="pl-1">
                            <h4 className="text-xs font-semibold text-[#e5e1e4] truncate group-hover:text-[#f3be65] transition-colors">
                              {apt.clientName}
                            </h4>
                            <p className="text-[10px] text-[#9c8f7e] truncate">
                              {apt.serviceName || "Corte de Autor"}
                            </p>
                          </div>

                          <div className="pl-1 flex items-center justify-between pt-1 border-t border-[#4f4537]/20 text-[10px]">
                            <span className="text-[#9c8f7e] truncate">
                              ✂️ {apt.barberName?.split(" ")[0]}
                            </span>
                            <span className="font-mono font-bold text-[#e5e1e4]">
                              {formatPrice(apt.price)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Day Footer Quick Add */}
                <div className="p-2 border-t border-[#4f4537]/20 bg-[#131315]/50">
                  <button
                    onClick={() =>
                      onSlotClick({
                        dateStr,
                        time: "10:00",
                        barberId:
                          selectedBarberId !== "all"
                            ? selectedBarberId
                            : barbers[0]?.id || "",
                      })
                    }
                    className="w-full py-1.5 rounded-lg bg-[#201f21] hover:bg-[#f3be65]/10 hover:text-[#f3be65] text-[#9c8f7e] text-[11px] font-medium flex items-center justify-center gap-1 transition-all"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    <span>Añadir</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

