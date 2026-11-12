"use client";

import React from "react";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import {
  getBiWeeklyDays,
  formatDateISO,
  getStatusStyle,
} from "./agendaUtils";

interface AgendaBiWeeklyViewProps {
  currentDate: Date;
  barbers: Barber[];
  appointments: Appointment[];
  selectedBarberId: string;
  onSelectAppointment: (appointment: Appointment) => void;
  onSelectDay: (date: Date) => void;
  onSlotClick: (slot: { dateStr: string; time: string; barberId: string }) => void;
}

const SPANISH_DAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const SPANISH_MONTHS_SHORT = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export function AgendaBiWeeklyView({
  currentDate,
  barbers,
  appointments,
  selectedBarberId,
  onSelectAppointment,
  onSelectDay,
  onSlotClick,
}: AgendaBiWeeklyViewProps) {
  const days = getBiWeeklyDays(currentDate);
  const todayStr = formatDateISO(new Date());

  const filteredAppointments =
    selectedBarberId === "all"
      ? appointments
      : appointments.filter((a) => a.barberId === selectedBarberId);

  // 15-day range metrics
  const biweeklyApts = filteredAppointments.filter((a) =>
    days.some((d) => formatDateISO(d) === a.date)
  );
  const totalRevenue = biweeklyApts
    .filter((a) => a.status !== "cancelled")
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  const avgDailyApts = (biweeklyApts.length / 15).toFixed(1);

  return (
    <div className="space-y-4">
      {/* 15-Day Strategic Summary Strip */}
      <div className="p-4 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#201f21] border border-[#4f4537]/40 flex items-center justify-center text-[#f3be65]">
            <span className="material-symbols-outlined text-[22px]">date_range</span>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#e5e1e4]">
              Panorama Quincenal (15 Días)
            </h3>
            <p className="text-xs text-[#9c8f7e]">
              Proyección de carga de trabajo, balance de turnos y recaudación estimada
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Volumen Quincenal</span>
            <span className="text-base font-mono font-bold text-[#e5e1e4]">
              {biweeklyApts.length} citas
            </span>
          </div>
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Promedio Diario</span>
            <span className="text-base font-mono font-bold text-[#f3be65]">
              {avgDailyApts} / día
            </span>
          </div>
          <div>
            <span className="text-[11px] text-[#9c8f7e] block">Total Proyectado</span>
            <span className="text-base font-mono font-bold text-[#22c55e]">
              {formatPrice(totalRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* 15 Days Grid (3 rows x 5 columns on desktop, responsive) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {days.map((day) => {
          const dateStr = formatDateISO(day);
          const isToday = dateStr === todayStr;
          const dayApts = filteredAppointments
            .filter((a) => a.date === dateStr)
            .sort((a, b) => a.time.localeCompare(b.time));

          const dayRevenue = dayApts
            .filter((a) => a.status !== "cancelled")
            .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

          return (
            <div
              key={dateStr}
              className={`rounded-2xl border transition-all flex flex-col justify-between ${
                isToday
                  ? "bg-[#201f21] border-[#f3be65]/60 shadow-[0_0_15px_rgba(243,190,101,0.12)]"
                  : "bg-[#1b1b1d] border-[#4f4537]/30 hover:border-[#f3be65]/40"
              }`}
            >
              {/* Card Header */}
              <div className="p-3 border-b border-[#4f4537]/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                      isToday
                        ? "bg-[#f3be65] text-[#432c00]"
                        : "bg-[#131315] text-[#e5e1e4] border border-[#4f4537]/30"
                    }`}
                  >
                    {day.getDate()}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#e5e1e4] block leading-tight">
                      {SPANISH_DAYS_SHORT[day.getDay()]},{" "}
                      {SPANISH_MONTHS_SHORT[day.getMonth()]}
                    </span>
                    {isToday && (
                      <span className="text-[10px] text-[#f3be65] font-bold">
                        HOY
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-[#f3be65] block">
                    {formatPrice(dayRevenue)}
                  </span>
                  <span className="text-[10px] text-[#9c8f7e]">
                    {dayApts.length} turnos
                  </span>
                </div>
              </div>

              {/* Card Body: Appointments Preview */}
              <div className="p-2.5 space-y-1.5 flex-1 min-h-[140px] max-h-[220px] overflow-y-auto">
                {dayApts.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-[#9c8f7e] py-6 text-xs">
                    <span className="text-[11px] opacity-60">Sin citas</span>
                  </div>
                ) : (
                  dayApts.slice(0, 4).map((apt) => {
                    const style = getStatusStyle(apt.status);
                    const originIcon =
                      apt.origin === "walkin" ? "⚡" : apt.origin === "phone" ? "📞" : "🌐";

                    return (
                      <div
                        key={apt.id}
                        onClick={() => onSelectAppointment(apt)}
                        className="p-1.5 rounded-lg bg-[#131315] hover:bg-[#252427] border border-[#4f4537]/20 cursor-pointer transition-all flex items-center justify-between gap-1 group"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`}
                          />
                          <span className="text-[9px] shrink-0" title={`Canal: ${apt.origin || "web"}`}>
                            {originIcon}
                          </span>
                          <span className="font-mono text-[10px] text-[#9c8f7e]">
                            {apt.time}
                          </span>
                          <span className="text-[11px] font-medium text-[#e5e1e4] truncate group-hover:text-[#f3be65]">
                            {apt.clientName.split(" ")[0]}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#9c8f7e] shrink-0 font-mono">
                          {formatPrice(apt.price)}
                        </span>
                      </div>
                    );
                  })
                )}

                {dayApts.length > 4 && (
                  <div
                    onClick={() => onSelectDay(day)}
                    className="text-[10px] text-center text-[#f3be65] hover:underline cursor-pointer pt-1 font-semibold"
                  >
                    +{dayApts.length - 4} citas más...
                  </div>
                )}
              </div>

              {/* Card Footer: Quick Actions */}
              <div className="p-2 border-t border-[#4f4537]/20 bg-[#131315]/40 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectDay(day)}
                  className="flex-1 py-1 px-2 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[11px] text-[#e5e1e4] font-medium transition-colors text-center"
                >
                  Ver Día
                </button>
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
                  className="w-7 h-7 rounded-lg bg-[#201f21] hover:bg-[#f3be65]/15 hover:text-[#f3be65] text-[#9c8f7e] flex items-center justify-center transition-colors"
                  title="Añadir cita"
                >
                  <span className="material-symbols-outlined text-[15px]">add</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

