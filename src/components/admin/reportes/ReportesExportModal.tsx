"use client";

import React, { useState, useEffect } from "react";
import { ReportDateRange, ReportSummaryMetrics, DailyAuditRecord, BarberRevenueShare } from "./reportesTypes";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

interface ReportesExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: ReportSummaryMetrics;
  auditRecords: DailyAuditRecord[];
  barberShares: BarberRevenueShare[];
  currentRange: ReportDateRange;
}

export const ReportesExportModal: React.FC<ReportesExportModalProps> = ({
  isOpen,
  onClose,
  metrics,
  auditRecords,
  barberShares,
  currentRange,
}) => {
  const [exportFormat, setExportFormat] = useState<"csv" | "pdf">("csv");
  const [includeBarberBreakdown, setIncludeBarberBreakdown] = useState(true);
  const [includeAuditLedger, setIncludeAuditLedger] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    setIsExporting(true);

    try {
      if (exportFormat === "csv") {
        // Build CSV Content
        let csv = "Fecha,Reservas,Atendidos,Ocupacion_Porcentaje,Ingresos_Netos_Bs,Ticket_Promedio_Bs,Estado\n";
        auditRecords.forEach((r) => {
          csv += `"${r.formattedDate}",${r.totalAppointments},${r.attendedClients},${r.occupancyRate},${r.netRevenue},${r.averageTicket},"${r.status}"\n`;
        });

        if (includeBarberBreakdown) {
          csv += "\n\nDesglose por Barbero\nBarbero,Turnos,Total_Facturado_Bs,Comision_Porcentaje,Comision_Pagar_Bs,Cuota_Porcentaje\n";
          barberShares.forEach((b) => {
            csv += `"${b.name}",${b.appointmentsCount},${b.totalRevenue},${b.commissionRate},${b.commissionPayable},${b.sharePercentage}\n`;
          });
        }

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Galanor_Reporte_Financiero_${currentRange}_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast.success("Archivo CSV descargado con éxito", {
          description: "Compatible con Excel y software contable",
        });
      } else {
        // PDF Export via Browser Print Dialogue
        window.print();
        toast.info("Preparando vista de impresión / PDF ejecutivo...");
      }

      onClose();
    } catch {
      toast.error("Error al exportar el reporte");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1b1d] rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 flex flex-col gap-4 border border-[#4f4537]/35 max-h-[92dvh] overflow-y-auto transform-gpu"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#4f4537]/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#201f21] border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65]">
              <span className="material-symbols-outlined text-[20px]">ios_share</span>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#e5e1e4]">
                Exportar Informe Financiero
              </h3>
              <span className="text-[11px] text-[#9c8f7e]">
                Galanor Barber Studio • Reporte Periódico
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] flex items-center justify-center text-[#9c8f7e] hover:text-[#e5e1e4] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Format Selector */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] block">
            Formato de Exportación
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setExportFormat("csv")}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                exportFormat === "csv"
                  ? "bg-[#201f21] border-[#f3be65] text-[#f3be65] shadow-sm"
                  : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">table_view</span>
              <span className="text-xs font-bold">CSV / Excel</span>
            </button>
            <button
              type="button"
              onClick={() => setExportFormat("pdf")}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                exportFormat === "pdf"
                  ? "bg-[#201f21] border-[#f3be65] text-[#f3be65] shadow-sm"
                  : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">picture_as_pdf</span>
              <span className="text-xs font-bold">PDF Imprimible</span>
            </button>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-2 pt-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f7e] block">
            Módulos a Incluir
          </label>
          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 text-xs text-[#e5e1e4] cursor-pointer">
            <input
              type="checkbox"
              checked={includeBarberBreakdown}
              onChange={(e) => setIncludeBarberBreakdown(e.target.checked)}
              className="rounded bg-[#201f21] border-[#4f4537]/50 text-[#f3be65] focus:ring-0"
            />
            <span>Desglose de comisiones y rendimiento por barbero</span>
          </label>
          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/25 text-xs text-[#e5e1e4] cursor-pointer">
            <input
              type="checkbox"
              checked={includeAuditLedger}
              onChange={(e) => setIncludeAuditLedger(e.target.checked)}
              className="rounded bg-[#201f21] border-[#4f4537]/50 text-[#f3be65] focus:ring-0"
            />
            <span>Libro diario de auditoría con ticket promedio</span>
          </label>
        </div>

        {/* Preview Summary */}
        <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center justify-between text-xs font-mono">
          <span className="text-[#9c8f7e]">Total auditado:</span>
          <span className="text-[#f3be65] font-bold">{formatPrice(metrics.totalRevenue)}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#4f4537]/20">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#9c8f7e] hover:text-[#e5e1e4] transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>{isExporting ? "Generando..." : "Descargar Informe"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
