export type ReportDateRange = "today" | "7d" | "30d" | "month" | "last_month" | "all";

export type ReportViewTab = "general" | "equipo";

export interface DailyAuditRecord {
  dateStr: string;
  formattedDate: string;
  isToday?: boolean;
  totalAppointments: number;
  attendedClients: number;
  occupancyRate: number;
  grossRevenue: number;
  netRevenue: number;
  averageTicket: number;
  status: "open" | "closed";
}

export interface ServicePerformance {
  id: string;
  name: string;
  count: number;
  revenue: number;
  percentage: number;
}

export interface BarberRevenueShare {
  barberId: string;
  name: string;
  role: string;
  avatar: string;
  appointmentsCount: number;
  totalRevenue: number;
  commissionRate: number;
  commissionPayable: number;
  sharePercentage: number;
  retentionRate: number;
  averageServiceMinutes: number;
  color: string;
}

export interface ReportSummaryMetrics {
  totalRevenue: number;
  revenueDeltaPercentage: number;
  averageTicket: number;
  averageTicketDelta: number;
  completedAppointments: number;
  totalAppointments: number;
  occupancyRate: number;
  retentionRate: number;
  repeatClientsCount: number;
  newClientsCount: number;
}
