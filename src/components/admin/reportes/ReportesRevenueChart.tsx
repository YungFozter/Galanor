"use client";

import React, { useState } from "react";
import { formatPrice } from "@/lib/utils";

export interface ChartDataPoint {
  dayLabel: string;
  dateStr: string;
  revenue: number;
  appointmentsCount: number;
}

interface ReportesRevenueChartProps {
  data: ChartDataPoint[];
}

export const ReportesRevenueChart: React.FC<ReportesRevenueChartProps> = ({ data }) => {
  const [hoveredPoint, setHoveredPoint] = useState<ChartDataPoint | null>(null);

  // If data is empty, provide a smooth default 7-day pattern
  const chartPoints =
    data.length > 0
      ? data
      : [
          { dayLabel: "Lun 18", dateStr: "2026-11-18", revenue: 840, appointmentsCount: 14 },
          { dayLabel: "Mar 19", dateStr: "2026-11-19", revenue: 1120, appointmentsCount: 18 },
          { dayLabel: "Mié 20", dateStr: "2026-11-20", revenue: 980, appointmentsCount: 16 },
          { dayLabel: "Jue 21", dateStr: "2026-11-21", revenue: 1350, appointmentsCount: 22 },
          { dayLabel: "Vie 22", dateStr: "2026-11-22", revenue: 1980, appointmentsCount: 28 },
          { dayLabel: "Sáb 23", dateStr: "2026-11-23", revenue: 2450, appointmentsCount: 34 },
          { dayLabel: "Dom 24", dateStr: "2026-11-24", revenue: 1650, appointmentsCount: 24 },
        ];

  const maxRevenue = Math.max(...chartPoints.map((p) => p.revenue), 100);
  const minRevenue = Math.min(...chartPoints.map((p) => p.revenue), 0);

  // Find peak point
  const peakPoint = chartPoints.reduce(
    (max, p) => (p.revenue > max.revenue ? p : max),
    chartPoints[0]
  );

  // SVG dimensions
  const width = 800;
  const height = 300;
  const paddingX = 40;
  const paddingTop = 40;
  const paddingBottom = 40;

  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingTop - paddingBottom;

  const pointsCount = chartPoints.length;
  const stepX = pointsCount > 1 ? innerWidth / (pointsCount - 1) : innerWidth;

  const coords = chartPoints.map((p, idx) => {
    const x = paddingX + idx * stepX;
    const normY = (p.revenue - minRevenue) / (maxRevenue - minRevenue || 1);
    const y = paddingTop + (1 - normY) * innerHeight;
    return { x, y, ...p };
  });

  // Generate SVG path strings
  const pathD = coords.reduce((acc, curr, idx) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    const prev = coords[idx - 1];
    // Smooth Bezier control points
    const cpX1 = prev.x + (curr.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (curr.x - prev.x) / 2;
    const cpY2 = curr.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
  }, "");

  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${height - paddingBottom} L ${coords[0].x} ${height - paddingBottom} Z`;

  // Average line Y
  const avgRevenue = chartPoints.reduce((acc, p) => acc + p.revenue, 0) / pointsCount;
  const avgY = paddingTop + (1 - (avgRevenue - minRevenue) / (maxRevenue - minRevenue || 1)) * innerHeight;

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 p-5 sm:p-6 flex flex-col justify-between shadow-sm relative">
      {/* Header & Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3 border-b border-[#4f4537]/20">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">show_chart</span>
            Curva de Facturación
          </span>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4] mt-0.5">
            Evolución de Ingresos Operativos
          </h3>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-1 rounded-full bg-[#f3be65]" />
            <span className="text-[#d3c4b2] font-medium">Facturación</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 border-t border-dashed border-[#9c8f7e]" />
            <span className="text-[#9c8f7e]">Promedio móvil</span>
          </div>
        </div>
      </div>

      {/* SVG Container */}
      <div className="w-full overflow-x-auto py-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[500px] overflow-visible"
        >
          <defs>
            <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f3be65" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#d4a24c" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#1b1b1d" stopOpacity="0" />
            </linearGradient>

            <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#f3be65" floodOpacity="0.6" />
            </filter>
          </defs>

          {/* Horizontal Grid Lines */}
          <line
            x1={paddingX}
            y1={paddingTop}
            x2={width - paddingX}
            y2={paddingTop}
            stroke="#4f4537"
            strokeOpacity="0.25"
            strokeDasharray="4 4"
          />
          <line
            x1={paddingX}
            y1={paddingTop + innerHeight / 2}
            x2={width - paddingX}
            y2={paddingTop + innerHeight / 2}
            stroke="#4f4537"
            strokeOpacity="0.25"
            strokeDasharray="4 4"
          />
          <line
            x1={paddingX}
            y1={height - paddingBottom}
            x2={width - paddingX}
            y2={height - paddingBottom}
            stroke="#4f4537"
            strokeOpacity="0.4"
          />

          {/* Average Line */}
          <line
            x1={paddingX}
            y1={avgY}
            x2={width - paddingX}
            y2={avgY}
            stroke="#9c8f7e"
            strokeOpacity="0.6"
            strokeDasharray="6 6"
          />

          {/* Area Fill */}
          <path d={areaD} fill="url(#goldAreaGrad)" />

          {/* Main Gold Line */}
          <path
            d={pathD}
            fill="none"
            stroke="#f3be65"
            strokeWidth="3"
            filter="url(#goldGlow)"
            strokeLinecap="round"
          />

          {/* Interactive Data Points */}
          {coords.map((pt) => {
            const isPeak = pt.dateStr === peakPoint.dateStr;
            return (
              <g
                key={pt.dateStr}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredPoint(pt)}
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {/* Vertical guide line on peak or hover */}
                {(isPeak || hoveredPoint?.dateStr === pt.dateStr) && (
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={pt.x}
                    y2={height - paddingBottom}
                    stroke="#f3be65"
                    strokeOpacity="0.5"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Outer ring for peak */}
                {isPeak && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="8"
                    fill="none"
                    stroke="#f3be65"
                    strokeWidth="1.5"
                    opacity="0.8"
                    className="animate-ping"
                  />
                )}

                {/* Main Node */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isPeak ? 5 : 4}
                  fill="#131315"
                  stroke="#f3be65"
                  strokeWidth="2.5"
                />

                {/* Date Label on X Axis */}
                <text
                  x={pt.x}
                  y={height - paddingBottom + 20}
                  textAnchor="middle"
                  fill="#9c8f7e"
                  fontSize="11"
                  fontFamily="Inter, sans-serif"
                >
                  {pt.dayLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating or Docked Detail Tooltip */}
      <div className="mt-2 p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
            grade
          </span>
          <span className="text-[#d3c4b2]">
            Día de mayor recaudación:{" "}
            <strong className="text-[#e5e1e4]">{peakPoint.dayLabel}</strong>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[#f3be65] font-bold">
            {formatPrice(peakPoint.revenue)}
          </span>
          <span className="text-[11px] text-[#9c8f7e]">
            ({peakPoint.appointmentsCount} citas)
          </span>
        </div>
      </div>
    </div>
  );
};
