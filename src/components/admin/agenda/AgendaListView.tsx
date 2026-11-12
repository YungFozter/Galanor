"use client";

import React from "react";
import { Appointment } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { getStatusStyle, useIsMounted, getAppointmentDelay } from "./agendaUtils";

interface AgendaListViewProps {
  appointments: Appointment[];
  onSelectAppointment: (appointment: Appointment) => void;
  onUpdateStatus: (id: string, newStatus: Appointment["status"]) => void;
  onOpenEditModal: (appointment: Appointment) => void;
  onDeleteAppointment: (id: string) => void;
}

export function AgendaListView({
  appointments,
  onSelectAppointment,
  onUpdateStatus,
  onOpenEditModal,
  onDeleteAppointment,
}: AgendaListViewProps) {
  const isMounted = useIsMounted();

  if (appointments.length === 0) {
    return (
      <div className="p-12 text-center text-[#9c8f7e] bg-[#1b1b1d] rounded-2xl border border-[#4f4537]/20 space-y-2">
        <span className="material-symbols-outlined text-4xl text-[#9c8f7e]/50 block">
          search_off
        </span>
        <h4 className="text-base font-semibold text-[#e5e1e4]">
          No se encontraron citas
        </h4>
        <p className="text-xs">
          Intenta ajustar los filtros de búsqueda, barbero o rango de fechas.
        </p>
      </div>
    );
  }

  const getWhatsAppLink = (apt: Appointment) => {
    // Fase 3: Solo recordatorio para citas pendientes (se oculta en completadas, cobradas, canceladas y en atencion)
    if (apt.status === "completed" || apt.status === "cancelled" || apt.status === "in_progress") {
      return null;
    }
    if (!apt.clientPhone) return null;
    const cleanPhone = apt.clientPhone.replace(/\D/g, "");
    if (!cleanPhone) return null;

    // Fase 5: Mensaje personalizado si tiene retraso detectado
    const delay = getAppointmentDelay(apt.time, apt.date, apt.status, isMounted);
    if (delay.isDelayed) {
      const msg = `Hola ${apt.clientName}, te escribimos de Galanor Barber Studio respecto a tu cita de hoy a las ${apt.time} (${apt.serviceName || "Servicio"}). ¿Todo en orden con tu llegada? ¡Te estamos esperando!`;
      return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    }

    const msg = `Hola ${apt.clientName}, te recordamos tu cita de barbería para la fecha ${apt.date} a las ${apt.time} (${apt.serviceName || "Servicio"}). ¡Te esperamos!`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden shadow-lg">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#131315] text-[#9c8f7e] uppercase text-[10px] tracking-wider border-b border-[#4f4537]/30">
            <tr>
              <th className="py-3 px-4">Fecha & Hora</th>
              <th className="py-3 px-4">Cliente</th>
              <th className="py-3 px-4">Servicio & Barbero</th>
              <th className="py-3 px-4 text-right">Precio</th>
              <th className="py-3 px-4 text-center">Estado</th>
              <th className="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4f4537]/20 text-[#e5e1e4]">
            {appointments.map((apt) => {
              const style = getStatusStyle(apt.status);
              const delay = getAppointmentDelay(apt.time, apt.date, apt.status, isMounted);
              const waLink = getWhatsAppLink(apt);

              return (
                <tr
                  key={apt.id}
                  onClick={() => onSelectAppointment(apt)}
                  className={`cursor-pointer transition-colors group ${
                    delay.isDelayed
                      ? "bg-[#271515]/30 hover:bg-[#271515]/50 border-l-2 border-l-[#ef4444]"
                      : "hover:bg-[#201f21]/80"
                  }`}
                >
                  {/* Date & Time */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${
                          delay.isDelayed
                            ? "text-[#f87171] bg-[#2a1414] border-[#ef4444]/50 shadow-[0_0_8px_rgba(239,68,68,0.2)]"
                            : "text-[#f3be65] bg-[#131315] border-[#4f4537]/30"
                        }`}
                      >
                        {apt.time}
                      </span>
                      <span className="text-xs text-[#d3c4b2]">{apt.date}</span>
                      {delay.isDelayed && (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#ef4444]/20 text-[#f87171] border border-[#ef4444]/40 animate-pulse"
                          title={`Retraso acumulado de ${delay.label}`}
                        >
                          <span className="w-1 h-1 rounded-full bg-[#ef4444] animate-ping" />
                          <span>Retraso ({delay.label})</span>
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Client */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[#e5e1e4] group-hover:text-[#f3be65] transition-colors">
                        {apt.clientName}
                      </span>
                      {apt.origin === "walkin" ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#f59e0b]/15 text-[#fbbf24] border border-[#f59e0b]/30">
                          <span className="material-symbols-outlined text-[11px]">bolt</span>
                          <span>Presencial</span>
                        </span>
                      ) : apt.origin === "phone" ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30">
                          <span className="material-symbols-outlined text-[11px]">call</span>
                          <span>Llamada</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#0284c7]/15 text-[#38bdf8] border border-[#0284c7]/30">
                          <span className="material-symbols-outlined text-[11px]">language</span>
                          <span>Cita Web</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#9c8f7e] mt-0.5">
                      <span>{apt.clientPhone}</span>
                      {waLink && (
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#22c55e] hover:underline flex items-center gap-0.5 text-[11px]"
                          title="Enviar WhatsApp"
                        >
                          <span className="material-symbols-outlined text-[13px]">chat</span>
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </td>

                  {/* Service & Barber */}
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#e5e1e4]">
                      {apt.serviceName || "Corte de Autor"}
                    </div>
                    <div className="text-xs text-[#f3be65] mt-0.5">
                      con {apt.barberName || "Barbero"}
                    </div>
                  </td>

                  {/* Price */}
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#e5e1e4] whitespace-nowrap">
                    {formatPrice(apt.price)}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${style.bg} ${style.text} ${style.border}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      <span>{style.label}</span>
                    </span>
                  </td>

                  {/* Quick Actions */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div
                      className="inline-flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Estado: Iniciar Atención (En Silla) si está en espera */}
                      {(apt.status === "confirmed" || apt.status === "pending") && (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "in_progress")}
                          className="p-1.5 rounded-lg bg-[#f3be65]/20 hover:bg-[#f3be65]/30 text-[#f3be65] border border-[#f3be65]/40 transition-colors cursor-pointer"
                          title="Sentar en silla (Iniciar atención)"
                        >
                          <span className="material-symbols-outlined text-[17px]">
                            play_arrow
                          </span>
                        </button>
                      )}

                      {/* Estado: Cobrar / Finalizar si está en atención o en espera */}
                      {apt.status === "in_progress" && (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "completed")}
                          className="p-1.5 rounded-lg bg-[#22c55e]/20 hover:bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/40 transition-colors cursor-pointer"
                          title="Cobrar y finalizar turno"
                        >
                          <span className="material-symbols-outlined text-[17px]">
                            payments
                          </span>
                        </button>
                      )}

                      {/* Volver a espera si está en silla o completada */}
                      {(apt.status === "completed" || apt.status === "in_progress") && (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "confirmed")}
                          className="p-1.5 rounded-lg bg-[#f59e0b]/15 hover:bg-[#f59e0b]/25 text-[#f59e0b] border border-[#f59e0b]/30 transition-colors cursor-pointer"
                          title="Regresar a sala de espera"
                        >
                          <span className="material-symbols-outlined text-[17px]">
                            schedule
                          </span>
                        </button>
                      )}

                      {/* Cancelar / Reactivar */}
                      {apt.status === "cancelled" ? (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "confirmed")}
                          className="p-1.5 rounded-lg bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 text-[#38bdf8] border border-[#38bdf8]/30 transition-colors cursor-pointer"
                          title="Reactivar cita cancelada"
                        >
                          <span className="material-symbols-outlined text-[17px]">
                            replay
                          </span>
                        </button>
                      ) : (
                        <button
                          onClick={() => onUpdateStatus(apt.id, "cancelled")}
                          className="p-1.5 rounded-lg bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#f87171] border border-[#ef4444]/30 transition-colors cursor-pointer"
                          title="Cancelar Cita"
                        >
                          <span className="material-symbols-outlined text-[17px]">
                            close
                          </span>
                        </button>
                      )}

                      <button
                        onClick={() => onOpenEditModal(apt)}
                        className="p-1.5 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#d3c4b2] border border-[#4f4537]/30 transition-colors cursor-pointer"
                        title="Editar Cita"
                      >
                        <span className="material-symbols-outlined text-[17px]">
                          edit
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `¿Estás seguro de eliminar permanentemente la cita de ${apt.clientName}?`
                            )
                          ) {
                            onDeleteAppointment(apt.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-[#201f21] hover:bg-red-500/20 text-[#9c8f7e] hover:text-red-400 border border-[#4f4537]/30 transition-colors cursor-pointer"
                        title="Eliminar registro"
                      >
                        <span className="material-symbols-outlined text-[17px]">
                          delete
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

