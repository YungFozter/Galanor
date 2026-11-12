import { useSyncExternalStore } from "react";
import { Appointment } from "@/types/models";
import { AgendaViewMode, AgendaKpis, DayCellData } from "./agendaTypes";

const emptySubscribe = () => () => {};

export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface DelayInfo {
  isDelayed: boolean;
  diffMinutes: number;
  label: string;
}

/**
 * Calculates whether an appointment is delayed past a threshold (default 15 mins).
 * Hydration-safe: returns default not delayed when not mounted or missing time.
 */
export function getAppointmentDelay(
  timeStr: string | undefined,
  dateStr: string | undefined,
  status: Appointment["status"],
  isMounted: boolean,
  thresholdMinutes: number = 15
): DelayInfo {
  if (!isMounted || !timeStr) {
    return { isDelayed: false, diffMinutes: 0, label: "" };
  }

  // Only appointments waiting to be attended (confirmed/pending) can be marked delayed
  if (status !== "confirmed" && status !== "pending") {
    return { isDelayed: false, diffMinutes: 0, label: "" };
  }

  // Only consider appointments scheduled for today
  const todayStr = formatDateISO(new Date());
  const aptDate = normalizeAppointmentDate(dateStr);
  if (aptDate !== todayStr) {
    return { isDelayed: false, diffMinutes: 0, label: "" };
  }

  const parts = timeStr.split(":");
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m)) {
    return { isDelayed: false, diffMinutes: 0, label: "" };
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const slotMinutes = h * 60 + m;
  const diffMinutes = currentMinutes - slotMinutes;

  if (diffMinutes >= thresholdMinutes) {
    let label = `+${diffMinutes}m`;
    if (diffMinutes >= 60) {
      const hours = Math.floor(diffMinutes / 60);
      const remainingMinutes = diffMinutes % 60;
      label = remainingMinutes > 0 ? `+${hours}h ${remainingMinutes}m` : `+${hours}h`;
    }
    return { isDelayed: true, diffMinutes, label };
  }

  return { isDelayed: false, diffMinutes, label: "" };
}

export const AGENDA_TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
  "20:00", "20:30", "21:00"
];

const SPANISH_MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const SPANISH_DAYS_FULL = [
  "Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"
];

const SPANISH_DAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateISO(str: string): Date {
  if (!str) return new Date();
  const parts = str.split("-");
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      return new Date(y, m, d, 12, 0, 0);
    }
  }
  const d = new Date(str);
  return isNaN(d.getTime()) ? new Date() : d;
}

export function normalizeAppointmentDate(dateStr?: string): string {
  if (!dateStr) return formatDateISO(new Date());
  const clean = dateStr.trim().toLowerCase();
  if (clean === "hoy" || clean === "today") {
    return formatDateISO(new Date());
  }
  if (clean === "mañana" || clean === "tomorrow") {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return formatDateISO(d);
  }
  if (clean.includes("2 días") || clean.includes("2 dias")) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return formatDateISO(d);
  }
  // If it's already YYYY-MM-DD (e.g. "2026-11-02")
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 10);
  }
  return formatDateISO(new Date());
}

export function getWeekDays(currentDate: Date): Date[] {
  const d = new Date(currentDate);
  d.setHours(12, 0, 0, 0);
  const dayOfWeek = d.getDay(); // 0 is Sunday, 1 is Monday
  // We want week starting on Monday
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(d);
  monday.setDate(d.getDate() + distanceToMonday);

  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const nextDay = new Date(monday);
    nextDay.setDate(monday.getDate() + i);
    days.push(nextDay);
  }
  return days;
}

export function getBiWeeklyDays(currentDate: Date): Date[] {
  const d = new Date(currentDate);
  d.setHours(12, 0, 0, 0);
  const days: Date[] = [];
  for (let i = 0; i < 15; i++) {
    const nextDay = new Date(d);
    nextDay.setDate(d.getDate() + i);
    days.push(nextDay);
  }
  return days;
}

export function getMonthCalendarWeeks(currentDate: Date): DayCellData[][] {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1, 12, 0, 0);
  const lastDayOfMonth = new Date(year, month + 1, 0, 12, 0, 0);

  // Monday = 1, Sunday = 7
  let firstDayWeekday = firstDayOfMonth.getDay();
  firstDayWeekday = firstDayWeekday === 0 ? 7 : firstDayWeekday;

  const todayStr = formatDateISO(new Date());

  // Determine starting date (Monday of the first week row)
  const startDate = new Date(firstDayOfMonth);
  startDate.setDate(firstDayOfMonth.getDate() - (firstDayWeekday - 1));

  const weeks: DayCellData[][] = [];
  const currentPointer = new Date(startDate);

  // Generate up to 6 rows if needed, or until past lastDayOfMonth and ended on Sunday
  for (let w = 0; w < 6; w++) {
    const week: DayCellData[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(currentPointer);
      const dateStr = formatDateISO(cellDate);
      const isCurrentMonth = cellDate.getMonth() === month;
      const isToday = dateStr === todayStr;
      const isPast = dateStr < todayStr;

      week.push({
        date: cellDate,
        dateStr,
        isCurrentMonth,
        isToday,
        isPast,
        dayNumber: cellDate.getDate(),
        dayName: SPANISH_DAYS_SHORT[cellDate.getDay()],
      });

      currentPointer.setDate(currentPointer.getDate() + 1);
    }
    weeks.push(week);

    // If we've reached after last day of month and finished the week, break
    if (currentPointer > lastDayOfMonth && w >= 4) {
      break;
    }
  }

  return weeks;
}

export function navigateDate(
  currentDate: Date,
  view: AgendaViewMode,
  direction: -1 | 1
): Date {
  const next = new Date(currentDate);
  next.setHours(12, 0, 0, 0);

  switch (view) {
    case "hoy":
    case "cronograma":
      next.setDate(next.getDate() + direction);
      break;
    case "semana":
      next.setDate(next.getDate() + direction * 7);
      break;
    case "quincena":
      next.setDate(next.getDate() + direction * 15);
      break;
    case "mes":
      next.setMonth(next.getMonth() + direction);
      break;
    case "lista":
      next.setDate(next.getDate() + direction * 7);
      break;
  }
  return next;
}

export function formatDateLabel(currentDate: Date, view: AgendaViewMode): string {
  const d = new Date(currentDate);
  const todayStr = formatDateISO(new Date());

  if (view === "hoy" || view === "cronograma") {
    const iso = formatDateISO(d);
    const dayName = SPANISH_DAYS_FULL[d.getDay()];
    const dayNum = d.getDate();
    const monthName = SPANISH_MONTHS[d.getMonth()];
    const year = d.getFullYear();
    const prefix = iso === todayStr ? "Hoy — " : "";
    return `${prefix}${dayName}, ${dayNum} de ${monthName} ${year}`;
  }

  if (view === "semana") {
    const week = getWeekDays(d);
    const start = week[0];
    const end = week[6];
    if (start.getMonth() === end.getMonth()) {
      return `${start.getDate()} – ${end.getDate()} de ${SPANISH_MONTHS[start.getMonth()]} ${start.getFullYear()}`;
    }
    return `${start.getDate()} ${SPANISH_MONTHS[start.getMonth()].slice(0, 3)} – ${end.getDate()} ${SPANISH_MONTHS[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;
  }

  if (view === "quincena") {
    const biweek = getBiWeeklyDays(d);
    const start = biweek[0];
    const end = biweek[14];
    if (start.getMonth() === end.getMonth()) {
      return `Quincena: ${start.getDate()} – ${end.getDate()} de ${SPANISH_MONTHS[start.getMonth()]} ${start.getFullYear()}`;
    }
    return `Quincena: ${start.getDate()} ${SPANISH_MONTHS[start.getMonth()].slice(0, 3)} – ${end.getDate()} ${SPANISH_MONTHS[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;
  }

  if (view === "mes") {
    return `${SPANISH_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  return `Vista General — Registro Completo`;
}

export function calculatePeriodKpis(
  appointments: Appointment[],
  activeChairs: number = 3
): AgendaKpis {
  const totalCount = appointments.length;
  const confirmedCount = appointments.filter(
    (a) => a.status === "confirmed" || a.status === "pending"
  ).length;
  const inProgressCount = appointments.filter((a) => a.status === "in_progress").length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const cancelledCount = appointments.filter((a) => a.status === "cancelled").length;

  const delayedCount = appointments.filter((a) => {
    const delay = getAppointmentDelay(a.time, a.date, a.status, true);
    return delay.isDelayed;
  }).length;

  const projectedRevenue = appointments
    .filter((a) => a.status !== "cancelled")
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  const completedRevenue = appointments
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  // Estimación de ocupación relativa a la jornada (por ej. 10 slots estándar x sillas)
  const maxPossibleSlots = Math.max(1, activeChairs * 9);
  const occupancyRate = Math.min(
    100,
    Math.round(((confirmedCount + inProgressCount + completedCount) / maxPossibleSlots) * 100)
  );

  return {
    totalCount,
    confirmedCount,
    inProgressCount,
    completedCount,
    cancelledCount,
    delayedCount,
    projectedRevenue,
    completedRevenue,
    occupancyRate,
  };
}

export function getStatusStyle(status: Appointment["status"]) {
  switch (status) {
    case "in_progress":
      return {
        label: "En Silla",
        bg: "bg-[#f3be65]/20",
        text: "text-[#f3be65]",
        border: "border-[#f3be65]/40",
        dot: "bg-[#f3be65] animate-ping",
      };
    case "confirmed":
      return {
        label: "Confirmada",
        bg: "bg-[#22c55e]/15",
        text: "text-[#22c55e]",
        border: "border-[#22c55e]/30",
        dot: "bg-[#22c55e]",
      };
    case "completed":
      return {
        label: "Atendida",
        bg: "bg-[#3b82f6]/15",
        text: "text-[#60a5fa]",
        border: "border-[#3b82f6]/30",
        dot: "bg-[#3b82f6]",
      };
    case "cancelled":
      return {
        label: "Cancelada",
        bg: "bg-[#ef4444]/15",
        text: "text-[#f87171]",
        border: "border-[#ef4444]/30",
        dot: "bg-[#ef4444]",
      };
    case "pending":
    default:
      return {
        label: "Pendiente",
        bg: "bg-[#f59e0b]/15",
        text: "text-[#fbbf24]",
        border: "border-[#f59e0b]/30",
        dot: "bg-[#f59e0b]",
      };
  }
}

