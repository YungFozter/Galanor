

export type AgendaViewMode = "hoy" | "cronograma" | "semana" | "quincena" | "mes" | "lista";

export interface AgendaFilterState {
  barberId: string;
  status: string;
  origin?: string;
  searchTerm: string;
}

export interface AgendaKpis {
  totalCount: number;
  confirmedCount: number;
  inProgressCount: number;
  completedCount: number;
  cancelledCount: number;
  delayedCount: number;
  projectedRevenue: number;
  completedRevenue: number;
  occupancyRate: number;
}

export interface DayCellData {
  date: Date;
  dateStr: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  dayNumber: number;
  dayName: string;
}

export interface AgendaSlotData {
  time: string;
  barberId: string;
  dateStr: string;
}
