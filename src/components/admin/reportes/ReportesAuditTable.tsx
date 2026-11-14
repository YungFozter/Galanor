"use client";

import React, { useState, useMemo } from "react";
import { DailyAuditRecord } from "./reportesTypes";
import { formatPrice } from "@/lib/utils";

interface ReportesAuditTableProps {
  records: DailyAuditRecord[];
  onDownloadCsv: () => void;
}

export const ReportesAuditTable: React.FC<ReportesAuditTableProps> = ({
  records,
  onDownloadCsv,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRecords = useMemo(() => {
    if (!searchTerm) return records;
    return records.filter((r) =>
      r.formattedDate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.dateStr.includes(searchTerm)
    );
  }, [records, searchTerm]);

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 shadow-sm flex flex-col gap-4">
      {/* Table Header & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#4f4537]/20">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">fact_check</span>
            Libro Diario Financiero
          </span>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4] mt-0.5">
            Registro Diario de Operaciones
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9c8f7e] text-[17px]">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrar por fecha..."
              className="pl-9 pr-3 py-2 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-[#e5e1e4] placeholder-[#9c8f7e] text-xs sm:text-sm focus:outline-none focus:border-[#f3be65] w-48 sm:w-56 transition-all"
            />
          </div>

          <button
            type="button"
            onClick={onDownloadCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] text-xs font-semibold border border-[#4f4537]/30 transition-all cursor-pointer"
            title="Descargar registro contable en CSV"
          >
            <span className="material-symbols-outlined text-[16px] text-[#f3be65]">download</span>
            <span className="hidden sm:inline">Descargar CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left min-w-[700px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-[#9c8f7e] bg-[#131315]/80 border-b border-[#4f4537]/25">
              <th className="py-3 px-4 rounded-l-xl">Fecha</th>
              <th className="py-3 px-4">Reservas</th>
              <th className="py-3 px-4">Atendidos</th>
              <th className="py-3 px-4">Ocupación</th>
              <th className="py-3 px-4">Ingresos Netos</th>
              <th className="py-3 px-4">Ticket Prom.</th>
              <th className="py-3 px-4 rounded-r-xl text-right">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4f4537]/15 text-xs sm:text-sm text-[#e5e1e4]">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-[#9c8f7e] text-xs">
                  No se encontraron registros para la fecha consultada.
                </td>
              </tr>
            ) : (
              filteredRecords.map((row) => (
                <tr
                  key={row.dateStr}
                  className="hover:bg-[#201f21]/70 transition-colors group"
                >
                  <td className="py-3.5 px-4 font-semibold text-[#e5e1e4] flex items-center gap-2">
                    {row.isToday && (
                      <span className="w-2 h-2 rounded-full bg-[#f3be65] animate-ping" />
                    )}
                    <span>{row.formattedDate}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#9c8f7e] font-mono">
                    {row.totalAppointments} turnos
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#e5e1e4]">
                    {row.attendedClients} clientes
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#22c55e]">
                        {row.occupancyRate}%
                      </span>
                      <div className="w-14 h-1.5 rounded-full bg-[#201f21] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#22c55e] to-[#f3be65] rounded-full"
                          style={{ width: `${row.occupancyRate}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#f3be65]">
                    {formatPrice(row.netRevenue)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#d3c4b2]">
                    {formatPrice(row.averageTicket)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {row.status === "open" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f3be65]/15 text-[#f3be65] border border-[#f3be65]/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-pulse" />
                        En curso
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#201f21] text-[#9c8f7e] border border-[#4f4537]/25">
                        Cerrado
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
