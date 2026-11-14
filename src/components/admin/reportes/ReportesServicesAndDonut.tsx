"use client";

import React from "react";
import { ServicePerformance, BarberRevenueShare } from "./reportesTypes";
import { formatPrice } from "@/lib/utils";

interface ReportesServicesAndDonutProps {
  topServices: ServicePerformance[];
  barberShares: BarberRevenueShare[];
  totalRevenue: number;
}

export const ReportesServicesAndDonut: React.FC<ReportesServicesAndDonutProps> = ({
  topServices,
  barberShares,
  totalRevenue,
}) => {
  // SVG Donut calculation
  // Radius = 40, circumference = 2 * PI * 40 = 251.327
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Block 1: Top Servicios Card */}
      <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold block">
              Catálogo de Servicios
            </span>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4]">
              Servicios Más Demandados
            </h3>
          </div>
          <span className="text-xs text-[#9c8f7e]">Por volumen</span>
        </div>

        <div className="space-y-3">
          {topServices.length === 0 ? (
            <p className="text-xs text-[#9c8f7e] text-center py-4">
              Sin datos suficientes en el período seleccionado.
            </p>
          ) : (
            topServices.slice(0, 5).map((serv) => (
              <div key={serv.id} className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#e5e1e4] truncate">{serv.name}</span>
                  <span className="text-[#f3be65] font-mono">{formatPrice(serv.revenue)}</span>
                </div>

                <div className="mt-2 w-full bg-[#131315] h-2 rounded-full overflow-hidden p-0.5">
                  <div
                    className="bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#ffb77b] h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.max(12, serv.percentage)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[10px] text-[#9c8f7e] mt-1.5 font-mono">
                  <span>{serv.count} servicios</span>
                  <span className="text-[#d3c4b2]">{serv.percentage}% del total</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Block 2: Revenue Share by Barber (SVG Donut) */}
      <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#4f4537]/20 pb-3">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold block">
              Distribución de Cuota
            </span>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4]">
              Cuota de Facturación por Barbero
            </h3>
          </div>
          <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
            pie_chart
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* SVG Donut Graphic */}
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#201f21"
                strokeWidth="14"
              />
              {barberShares.map((b) => {
                const strokeDasharray = `${(b.sharePercentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
                accumulatedPercent += b.sharePercentage;

                return (
                  <circle
                    key={b.barberId}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={b.color || "#f3be65"}
                    strokeWidth="14"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] text-[#9c8f7e] uppercase tracking-wider font-semibold">
                Equipo
              </span>
              <span className="font-mono text-xs font-bold text-[#e5e1e4]">
                {barberShares.length} esp.
              </span>
            </div>
          </div>

          {/* Legend Items */}
          <div className="flex-1 w-full flex flex-col gap-2">
            {barberShares.map((b) => (
              <div
                key={b.barberId}
                className="flex items-center justify-between text-xs py-1 border-b border-[#4f4537]/15 last:border-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: b.color || "#f3be65" }}
                  />
                  <span className="text-[#e5e1e4] font-medium truncate">
                    {b.name.split(" ")[0]} {b.name.split(" ")[1]?.[0] || ""}.
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono">
                  <span className="text-xs font-bold text-[#f3be65]">
                    {b.sharePercentage}%
                  </span>
                  <span className="text-[10px] text-[#9c8f7e]">
                    ({formatPrice(b.totalRevenue)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
