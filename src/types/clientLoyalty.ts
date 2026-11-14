/**
 * Definiciones de tipos para Clientes & Club de Fidelidad (Galanor Nocturne Atelier)
 */

import { Client } from "./models";

export type ClientLoyaltyTier = "Bronce" | "Plata" | "Oro";

export interface LoyaltyReward {
  id: string;
  title: string;
  category: "corte" | "barba" | "tratamiento" | "producto";
  pointsCost: number;
  icon: string;
  description: string;
  timesRedeemed: number;
  badge?: string;
}

export interface LoyaltyRedemption {
  id: string;
  clientId: string;
  clientName: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  date: string;
  status: "reclamado" | "pendiente" | "canjeado";
}

export interface ClientFilterState {
  search: string;
  tier: "all" | ClientLoyaltyTier;
  barber: string;
  status: "all" | "active" | "frequent" | "inactive" | "with_points";
  sortBy: "lastVisit" | "points" | "visits" | "name";
}

export interface ClientKpisData {
  totalClients: number;
  activeThisMonth: number;
  pointsInCirculation: number;
  retentionRatePct: number;
  verifiedPhonePct: number;
  avgReturnDays: number;
}

export interface ClientAppointmentHistoryItem {
  id: string;
  date: string;
  serviceName: string;
  barberName: string;
  price: number;
  status: "completed" | "in_progress" | "cancelled";
  notes?: string;
}
