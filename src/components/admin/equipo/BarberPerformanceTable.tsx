"use client";

import React, { useState, useMemo } from "react";
import { Barber } from "@/types/models";
import { TeamPerformancePeriod } from "@/types/barberTeam";
import { toast } from "sonner";

interface BarberPerformanceTableProps {
  barbers: Barber[];
  onSelectBarber: (barber: Barber) => void;
}

export const BarberPerformanceTable: React.FC<BarberPerformanceTableProps> = ({
  barbers,
  onSelectBarber,
}) => {
  const [period, setPeriod] = useState<TeamPerformancePeriod>("30days");

  // Dynamic calculations based on period
  const multiplier = period === "year" ? 11.5 : period === "month" ? 1.0 : 0.95;

  const records = useMemo(() => {
    return barbers
      .filter((b) => b.isActive !== false)
      .map((barber) => {
        const baseServices = barber.experienceYears ? barber.experienceYears * 22 + 40 : 90;
        const servicesDone = Math.round(baseServices * multiplier);
        const avgPrice = 65; // average price per service in Bs.
        const grossRevenue = servicesDone * avgPrice;
        const commissionRate = barber.commissionRate || 50;
        const commissionEarned = Math.round(grossRevenue * (commissionRate / 100));
        const clientsServed = Math.round(servicesDone * 0.84);
        const recurringPct = Math.min(88, 55 + (barber.experienceYears || 2) * 3);
        const trend = 5 + ((barber.experienceYears || 2) * 2) % 15;

        return {
          barber,
          barberId: barber.id,
          barberName: barber.name,
          avatar: barber.avatar,
          role: barber.role,
          chairName: barber.chairName || barber.chairId || "Silla Asignada",
          servicesDone,
          primaryCategory: barber.specialties?.[0] || "Cortes & Barba",
          clientsServed,
          recurringClientsPct: recurringPct,
          grossRevenue,
          commissionRate,
          commissionEarned,
          rating: Number(barber.rating) || 4.9,
          reviewCount: barber.reviewCount || 40,
          trendVsLastPeriodPct: trend,
        };
      });
  }, [barbers, multiplier]);

  // Total sums
  const totalRevenue = useMemo(
    () => records.reduce((sum, r) => sum + r.grossRevenue, 0),
    [records]
  );
  const totalCommissions = useMemo(
    () => records.reduce((sum, r) => sum + r.commissionEarned, 0),
    [records]
  );
  const totalServices = useMemo(
    () => records.reduce((sum, r) => sum + r.servicesDone, 0),
    [records]
  );

  // Export to CSV function
  const handleExportCSV = () => {
    try {
      const headers = [
        "Barbero",
        "Rol",
        "Silla",
        "Servicios Realizados",
        "Clientes Atendidos",
        "Recurrencia %",
        "Facturación Bruta (Bs)",
        "Comisión %",
        "Comisión a Liquidar (Bs)",
        "Rating",
      ];

      const rows = records.map((r) => [
        `"${r.barberName}"`,
        `"${r.role}"`,
        `"${r.chairName}"`,
        r.servicesDone,
        r.clientsServed,
        `${r.recurringClientsPct}%`,
        r.grossRevenue,
        `${r.commissionRate}%`,
        r.commissionEarned,
        r.rating,
      ]);

      const csvContent =
        "data:text/csv;charset=utf-8,\uFEFF" +
        [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `Rendimiento_Equipo_Galanor_${period}_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Reporte de rendimiento exportado en CSV exitosamente");
    } catch (err) {
      console.error("Error exporting CSV:", err);
      toast.error("Error al exportar reporte");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-4 pt-4">
      {/* Header & Period Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] uppercase tracking-widest text-[#f3be65] font-semibold">
              Auditoría & Finanzas
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#4f4537]" />
            <span className="text-xs text-[#9c8f7e]">Supervisión del Jefe</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#e5e1e4]">
            Rendimiento Comercial del Equipo
          </h2>
          <p className="text-xs text-[#9c8f7e]">
            Métricas consolidadas de facturación, servicios prestados y liquidación de comisiones pactadas.
          </p>
        </div>

        {/* Period Selector Pills */}
        <div className="inline-flex p-1 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 self-start sm:self-auto shrink-0 shadow-sm">
          <button
            type="button"
            onClick={() => setPeriod("30days")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === "30days"
                ? "bg-[#201f21] text-[#f3be65] shadow-sm border border-[#4f4537]/40"
                : "text-[#9c8f7e] hover:text-[#e5e1e4]"
            }`}
          >
            Últimos 30 días
          </button>
          <button
            type="button"
            onClick={() => setPeriod("month")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === "month"
                ? "bg-[#201f21] text-[#f3be65] shadow-sm border border-[#4f4537]/40"
                : "text-[#9c8f7e] hover:text-[#e5e1e4]"
            }`}
          >
            Este mes
          </button>
          <button
            type="button"
            onClick={() => setPeriod("year")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === "year"
                ? "bg-[#201f21] text-[#f3be65] shadow-sm border border-[#4f4537]/40"
                : "text-[#9c8f7e] hover:text-[#e5e1e4]"
            }`}
          >
            Año en curso
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="w-full overflow-hidden rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#201f21] text-[#9c8f7e] uppercase tracking-wider text-[11px] font-semibold border-b border-[#4f4537]/20">
                <th className="py-3.5 px-5">Barbero / Silla</th>
                <th className="py-3.5 px-4">Servicios</th>
                <th className="py-3.5 px-4">Clientes Atendidos</th>
                <th className="py-3.5 px-4">Facturación Bruta</th>
                <th className="py-3.5 px-4">Comisión a Liquidar</th>
                <th className="py-3.5 px-4">Rating</th>
                <th className="py-3.5 px-5 text-right">Ficha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4f4537]/15 text-[#e5e1e4]">
              {records.map((r) => (
                <tr
                  key={r.barberId}
                  className="hover:bg-[#201f21]/60 transition-colors group"
                >
                  {/* Barber Info */}
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={r.avatar}
                        alt={r.barberName}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#4f4537]/40 shadow-inner"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-serif font-semibold text-sm text-[#e5e1e4] group-hover:text-[#f3be65] transition-colors truncate">
                          {r.barberName}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#9c8f7e]">
                          <span className="text-[#f3be65] font-medium">{r.role}</span>
                          <span>•</span>
                          <span className="truncate">{r.chairName}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Services */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="font-mono font-semibold text-sm text-[#e5e1e4]">
                        {r.servicesDone}
                      </span>
                      <span className="text-[11px] text-[#9c8f7e] truncate max-w-[130px]">
                        {r.primaryCategory}
                      </span>
                    </div>
                  </td>

                  {/* Clients */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="font-mono font-semibold text-sm text-[#e5e1e4]">
                        {r.clientsServed} clientes
                      </span>
                      <span className="text-[11px] text-emerald-400 font-medium">
                        {r.recurringClientsPct}% recurrentes
                      </span>
                    </div>
                  </td>

                  {/* Revenue */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="font-serif font-semibold text-sm text-[#f3be65]">
                        Bs. {r.grossRevenue.toLocaleString("es-BO")},00
                      </span>
                      <span className="text-[11px] text-[#9c8f7e]">
                        +{r.trendVsLastPeriodPct}% vs previo
                      </span>
                    </div>
                  </td>

                  {/* Commission */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="font-mono font-semibold text-sm text-[#e5e1e4]">
                        Bs. {r.commissionEarned.toLocaleString("es-BO")},00
                      </span>
                      <span className="text-[11px] text-[#ffdcc2]">
                        {r.commissionRate}% pactado
                      </span>
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-[#f3be65]">
                        {r.rating}
                      </span>
                      <span
                        className="material-symbols-outlined text-[#f3be65] text-[14px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                      <span className="text-[#9c8f7e] text-[11px]">({r.reviewCount})</span>
                    </div>
                  </td>

                  {/* Action */}
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectBarber(r.barber)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#f3be65] font-semibold text-xs border border-[#4f4537]/30 transition-all cursor-pointer shadow-sm"
                    >
                      <span>Ver Ficha</span>
                      <span className="material-symbols-outlined text-[15px]">
                        chevron_right
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Summary Bar */}
        <div className="px-5 py-4 bg-[#201f21] border-t border-[#4f4537]/20 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs text-[#9c8f7e]">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-[#f3be65]">
                pie_chart
              </span>
              <span>
                Facturación total:{" "}
                <strong className="text-[#e5e1e4] font-serif text-sm">
                  Bs. {totalRevenue.toLocaleString("es-BO")},00
                </strong>
              </span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-emerald-400">
                payments
              </span>
              <span>
                Comisiones a pagar:{" "}
                <strong className="text-[#f3be65] font-mono text-sm">
                  Bs. {totalCommissions.toLocaleString("es-BO")},00
                </strong>
              </span>
            </div>
            <span>•</span>
            <span>
              Servicios: <strong className="text-[#e5e1e4] font-mono">{totalServices}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131315] hover:bg-[#1b1b1d] border border-[#4f4537]/30 text-[#e5e1e4] hover:text-[#f3be65] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span>Exportar CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131315] hover:bg-[#1b1b1d] border border-[#4f4537]/30 text-[#e5e1e4] hover:text-[#f3be65] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">print</span>
              <span>Imprimir</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

