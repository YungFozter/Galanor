/**
 * Definiciones de tipos para la Gestión del Equipo de Barberos (Galanor Nocturne Atelier)
 * Gobernanza, control del Jefe (Owner), comisiones, horarios, medios y estados en vivo.
 */

import { Barber } from "./models";

export type BarberWorkStatus = "available" | "busy" | "away" | "off_duty";

export type BarberShiftType = "morning" | "afternoon" | "full" | "flexible";

export interface ShiftDefinition {
  type: BarberShiftType;
  label: string;
  shortLabel: string;
  hours: string; // ej. "09:00 - 14:30"
  icon: string;
}

export const SHIFT_DEFINITIONS: Record<BarberShiftType, ShiftDefinition> = {
  morning: {
    type: "morning",
    label: "Turno Mañana",
    shortLabel: "MAÑANA",
    hours: "09:00 - 14:30",
    icon: "wb_sunny",
  },
  afternoon: {
    type: "afternoon",
    label: "Turno Tarde",
    shortLabel: "TARDE",
    hours: "14:30 - 20:30",
    icon: "wb_twilight",
  },
  full: {
    type: "full",
    label: "Jornada Completa",
    shortLabel: "COMPLETA",
    hours: "09:00 - 20:00",
    icon: "schedule",
  },
  flexible: {
    type: "flexible",
    label: "Rotativo / Relevo",
    shortLabel: "RELEVO",
    hours: "Rotativo",
    icon: "sync_alt",
  },
};

export interface BarberDaySchedule {
  active: boolean;
  start: string; // ej. "09:00"
  end: string;   // ej. "19:00"
}

export interface BarberWeeklySchedule {
  monday: BarberDaySchedule;
  tuesday: BarberDaySchedule;
  wednesday: BarberDaySchedule;
  thursday: BarberDaySchedule;
  friday: BarberDaySchedule;
  saturday: BarberDaySchedule;
  sunday: BarberDaySchedule;
  [key: string]: BarberDaySchedule;
}

export interface BarberPortfolioItem {
  id: string;
  title: string;
  imageUrl: string;
  category: "fade" | "beard" | "classic" | "color" | "treatment";
  dateAdded?: string;
}

export interface BarberTeamMember extends Barber {
  phone?: string;
  email?: string;
  chairId?: string;
  chairName?: string;
  status: BarberWorkStatus;
  isActive: boolean;
  commissionRate: number; // Porcentaje pactado (ej: 50 = 50%)
  productCommissionRate?: number; // Comisión por venta de productos (ej: 15%)
  schedule?: BarberWeeklySchedule;
  portfolio?: BarberPortfolioItem[];
  joinedDate?: string;
  currentClientName?: string;
  currentServiceName?: string;
  currentTurnFinishTime?: string;
  todayTurnsCount?: number;
  todayMaxCapacity?: number;
  fidelizedCount?: number;
}

export interface TeamKpisData {
  totalStaff: number;
  activeOnShift: number;
  totalChairs: number;
  averageRating: number;
  totalReviews: number;
  averageOccupancyPct: number;
}

export interface BarberPerformanceRecord {
  barberId: string;
  barberName: string;
  avatar: string;
  role: string;
  chairName: string;
  servicesDone: number;
  primaryCategory: string;
  clientsServed: number;
  recurringClientsPct: number;
  grossRevenue: number;
  commissionRate: number;
  commissionEarned: number;
  rating: number;
  reviewCount: number;
  trendVsLastPeriodPct: number;
}

export type TeamPerformancePeriod = "30days" | "month" | "year";

export interface TeamFilterState {
  search: string;
  status: "all" | BarberWorkStatus;
  specialty: string;
  chair: string;
}

/**
 * Matriz de Roles y Permisos (RBAC) para el Módulo de Equipo
 */
export type StaffRole = "jefe" | "recepcion" | "barbero";

export interface RoleCapabilities {
  canAddBarber: boolean;
  canEditBarber: boolean;
  canDeactivateBarber: boolean;
  canViewCommissions: boolean;
  canEditCommissions: boolean;
  canChangeLiveStatus: boolean;
  canReassignAppointments: boolean;
  canExportFinancials: boolean;
  canViewOtherBarberCommissions: boolean;
}

export const ROLE_CAPABILITIES: Record<StaffRole, RoleCapabilities> = {
  jefe: {
    canAddBarber: true,
    canEditBarber: true,
    canDeactivateBarber: true,
    canViewCommissions: true,
    canEditCommissions: true,
    canChangeLiveStatus: true,
    canReassignAppointments: true,
    canExportFinancials: true,
    canViewOtherBarberCommissions: true,
  },
  recepcion: {
    canAddBarber: false,
    canEditBarber: false,
    canDeactivateBarber: false,
    canViewCommissions: false,
    canEditCommissions: false,
    canChangeLiveStatus: true, // Para marcar llegada o almuerzo
    canReassignAppointments: true,
    canExportFinancials: false,
    canViewOtherBarberCommissions: false,
  },
  barbero: {
    canAddBarber: false,
    canEditBarber: false, // Solo puede editar su propia foto/portfolio
    canDeactivateBarber: false,
    canViewCommissions: true, // Solo las suyas propias
    canEditCommissions: false,
    canChangeLiveStatus: true, // Su propio estado en vivo
    canReassignAppointments: false,
    canExportFinancials: false,
    canViewOtherBarberCommissions: false,
  },
};
