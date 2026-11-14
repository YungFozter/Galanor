"use client";

import React, { useMemo } from "react";
import { Appointment, Barber } from "@/types/models";
import { formatDateISO, getAppointmentDelay } from "./agendaUtils";

interface AgendaQueueDrawerProps {
  appointments: Appointment[];
  barbers: Barber[];
  isOpen: boolean;
  onClose: () => void;
  onSelectAppointment: (appointment: Appointment) => void;
  onCheckIn: (appointmentId: string) => void;
  currentDate: Date;
}

export const AgendaQueueDrawer: React.FC<AgendaQueueDrawerProps> = ({
  appointments,
  barbers,
  isOpen,
  onClose,
  onSelectAppointment,
  onCheckIn,
  currentDate,
}) => {
  const currentDateStr = formatDateISO(currentDate);

  // Filter appointments in waiting state (confirmed or pending) for the current date
  const waitingAppointments = useMemo(() => {
    return appointments
      .filter(
        (a) =>
          a.date === currentDateStr &&
          (a.status === "confirmed" || a.status === "pending")
      )
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, currentDateStr]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[calc(100vw-2rem)] w-[380px] animate-fade-in">
      <div className="w-full bg-[#1b1b1d]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-[#4f4537]/40 p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-[#4f4537]/25">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
              door_open
            </span>
            <div>
              <h4 className="font-semibold text-xs sm:text-sm text-[#e5e1e4]">
                Próximos en Ingresar
              </h4>
              <span className="text-[10px] text-[#9c8f7e] block">
                Sala de espera activa ({waitingAppointments.length})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-[#f3be65]/15 text-[#f3be65] text-[10px] font-mono font-bold border border-[#f3be65]/30">
              {waitingAppointments.length} en espera
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#e5e1e4] flex items-center justify-center transition-colors"
              title="Cerrar panel de espera"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        </div>

        {/* List of Waiting Clients */}
        <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto scrollbar-thin pr-1">
          {waitingAppointments.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-[#201f21]/60 border border-[#4f4537]/15">
              <span className="material-symbols-outlined text-3xl text-[#9c8f7e]/60 mb-1.5 block">
                chair
              </span>
              <p className="text-xs font-semibold text-[#e5e1e4]">
                Sala de espera despejada
              </p>
              <p className="text-[11px] text-[#9c8f7e] mt-0.5">
                No hay clientes esperando turno en este momento.
              </p>
            </div>
          ) : (
            waitingAppointments.map((apt) => {
              const barber = barbers.find((b) => b.id === apt.barberId);
              const initials = apt.clientName
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
                .toUpperCase() || "CL";

              const delayInfo = getAppointmentDelay(apt.time, apt.date, apt.status, true);

              // Calculate time countdown relative to now
              const now = new Date();
              const [h, m] = apt.time.split(":").map(Number);
              const targetMinutes = h * 60 + m;
              const currentMinutes = now.getHours() * 60 + now.getMinutes();
              const diff = targetMinutes - currentMinutes;

              let timeTag = `a las ${apt.time}`;
              if (delayInfo.isDelayed) {
                timeTag = `Atrasado (${delayInfo.label})`;
              } else if (diff > 0 && diff <= 60) {
                timeTag = `en ~${diff} min`;
              } else if (diff <= 0 && diff > -15) {
                timeTag = "Llegó al salón";
              }

              return (
                <div
                  key={apt.id}
                  className="p-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] transition-all border border-[#4f4537]/20 flex flex-col gap-2 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      onClick={() => onSelectAppointment(apt)}
                      className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#353437] text-[#f3be65] font-bold text-xs flex items-center justify-center border border-[#f3be65]/30 shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-xs text-[#e5e1e4] truncate group-hover:text-[#f3be65] transition-colors">
                            {apt.clientName}
                          </span>
                          {apt.origin === "walkin" && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#f3be65]/15 text-[#f3be65] font-semibold border border-[#f3be65]/30">
                              Walk-in
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#9c8f7e] truncate block">
                          {apt.barberName || barber?.name || "Barbero"} •{" "}
                          {barber?.chairName || "Silla 01"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <span className="font-mono text-xs font-bold text-[#f3be65]">
                        {apt.time}
                      </span>
                      <span
                        className={`text-[10px] ${
                          delayInfo.isDelayed
                            ? "text-[#f87171] font-semibold"
                            : "text-[#9c8f7e]"
                        }`}
                      >
                        {timeTag}
                      </span>
                    </div>
                  </div>

                  {/* Hospitality / Service Badge & Fast Check-In CTA */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#4f4537]/15">
                    <span className="text-[10px] text-[#d3c4b2] truncate">
                      {apt.serviceName || "Corte de Autor"}
                    </span>

                    <button
                      type="button"
                      onClick={() => onCheckIn(apt.id)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-[11px] font-bold transition-all shadow-sm"
                      title="Sentar cliente en el sillón de atención inmediatamente"
                    >
                      <span className="material-symbols-outlined text-[14px]">chair</span>
                      <span>Pasar a Silla</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
