"use client";

import React from "react";
import { Appointment, Barber } from "@/types/models";
import { formatPrice } from "@/lib/utils";

interface AgendaPrintSheetProps {
  appointments: Appointment[];
  dateLabel: string;
  barbers: Barber[];
  salonName?: string;
}

export function AgendaPrintSheet({
  appointments,
  dateLabel,
  barbers,
  salonName = "Galanor Barber Studio",
}: AgendaPrintSheetProps) {
  const sortedAppointments = [...appointments].sort((a, b) =>
    a.time.localeCompare(b.time)
  );

  const totalRevenue = sortedAppointments
    .filter((a) => a.status !== "cancelled")
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  const confirmedCount = sortedAppointments.filter(
    (a) => a.status === "confirmed" || a.status === "pending"
  ).length;

  const inProgressCount = sortedAppointments.filter(
    (a) => a.status === "in_progress"
  ).length;

  const completedCount = sortedAppointments.filter(
    (a) => a.status === "completed"
  ).length;

  return (
    <div className="print-only p-8 bg-white text-black font-sans">
      {/* Header */}
      <div className="border-b-2 border-black pb-4 mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black uppercase">
            {salonName}
          </h1>
          <p className="text-sm font-semibold text-gray-700 mt-0.5">
            Hoja de Turnos y Ruta Operativa Diaria
          </p>
          <p className="text-xs text-gray-500 mt-1 font-mono">
            Período: <strong>{dateLabel}</strong>
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs text-gray-600">
            Impreso: {new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            Barberos Activos: <strong>{barbers.length}</strong>
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-4 gap-3 p-3 bg-gray-100 rounded-lg mb-6 border border-gray-300 text-xs">
        <div>
          <span className="text-gray-500 block">Total Registros</span>
          <strong className="text-sm text-black">{sortedAppointments.length} turnos</strong>
        </div>
        <div>
          <span className="text-gray-500 block">En Espera / Activas</span>
          <strong className="text-sm text-amber-700">{confirmedCount} citas</strong>
        </div>
        <div>
          <span className="text-gray-500 block">Atendidas / En Silla</span>
          <strong className="text-sm text-blue-700">
            {completedCount} atendidas {inProgressCount > 0 ? `(${inProgressCount} en silla)` : ""}
          </strong>
        </div>
        <div>
          <span className="text-gray-500 block">Total Previsto en Caja</span>
          <strong className="text-sm text-emerald-800">{formatPrice(totalRevenue)}</strong>
        </div>
      </div>

      {/* Turnos Table */}
      <table className="print-table w-full text-xs">
        <thead>
          <tr>
            <th style={{ width: "65px" }}>Hora</th>
            <th>Cliente</th>
            <th>Teléfono</th>
            <th style={{ width: "85px" }}>Canal</th>
            <th>Servicio</th>
            <th>Barbero</th>
            <th style={{ width: "70px", textAlign: "right" }}>Precio</th>
            <th style={{ width: "90px", textAlign: "center" }}>Estado</th>
            <th style={{ width: "70px", textAlign: "center" }}>Firma / Caja</th>
          </tr>
        </thead>
        <tbody>
          {sortedAppointments.length === 0 ? (
            <tr>
              <td colSpan={9} className="text-center py-6 text-gray-500 italic">
                No hay citas programadas para este período.
              </td>
            </tr>
          ) : (
            sortedAppointments.map((apt) => {
              const originLabel =
                apt.origin === "walkin"
                  ? "Presencial"
                  : apt.origin === "phone"
                  ? "Llamada"
                  : "Web";

              const statusLabel =
                apt.status === "completed"
                  ? "Atendida"
                  : apt.status === "in_progress"
                  ? "En Silla"
                  : apt.status === "cancelled"
                  ? "Cancelada"
                  : "En Espera";

              return (
                <tr key={apt.id}>
                  <td className="font-mono font-bold">{apt.time}</td>
                  <td className="font-semibold text-black">{apt.clientName}</td>
                  <td className="font-mono text-gray-700">{apt.clientPhone || "-"}</td>
                  <td>{originLabel}</td>
                  <td>{apt.serviceName || "Servicio"}</td>
                  <td>{apt.barberName || "-"}</td>
                  <td style={{ textAlign: "right" }} className="font-mono font-bold">
                    {formatPrice(apt.price)}
                  </td>
                  <td style={{ textAlign: "center" }}>{statusLabel}</td>
                  <td style={{ textAlign: "center" }}>[ &nbsp; ]</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Footer Notes for Reception */}
      <div className="mt-8 pt-4 border-t border-gray-400 flex justify-between text-[11px] text-gray-600">
        <div>
          <p>Responsable de Recepción: ___________________________</p>
        </div>
        <div>
          <p>Cierre de Caja Diario Verificado: [ &nbsp; ] Sí &nbsp;&nbsp; [ &nbsp; ] No</p>
        </div>
      </div>
    </div>
  );
}

