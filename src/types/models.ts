export interface Tenant {
  id: string;
  slug: string;
  name: string;
  ownerEmail: string;
  phone?: string;
  address?: string;
  city?: string;
  chairsCount: number;
  settings?: Record<string, unknown>;
  createdAt?: string;
}

export interface User {
  id: string;
  tenantId: string;
  email: string;
  role: "owner" | "admin" | "barber";
  fullName: string;
}

export type ServiceCategory = "all" | "haircut" | "beard" | "combo" | "treatment";

export interface Service {
  id: string;
  tenantId?: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  category: ServiceCategory;
  popular?: boolean;
}

export interface Barber {
  id: string;
  tenantId?: string;
  name: string;
  role: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  avatar: string;
  specialties: string[];
  bio: string;
  commissionRate?: number;
  productCommissionRate?: number;
  phone?: string;
  email?: string;
  chairId?: string;
  chairName?: string;
  shiftType?: "morning" | "afternoon" | "full" | "flexible";
  shiftHours?: string;
  status?: "available" | "busy" | "away" | "off_duty";
  schedule?: Record<string, { active: boolean; start: string; end: string }>;
  isActive?: boolean;
}

export interface Client {
  id: string;
  tenantId?: string;
  name: string;
  phone: string;
  email?: string;
  points: number;
  tier: "Bronce" | "Plata" | "Oro";
  totalVisits: number;
  totalSpent: number;
  lastVisit?: string;
  notes?: string;
  avatar?: string;
  preferredBarberId?: string;
  preferredBarberName?: string;
  hairType?: string;
  beveragePreference?: string;
  bladePreference?: string;
  preferredStyle?: string;
  loyaltyStamps?: number;
  isVip?: boolean;
  status?: "active" | "frequent" | "inactive";
  createdAt?: string;
}

export type AppointmentStatus =
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "pending";

export type AppointmentOrigin = "walkin" | "web" | "phone";

export interface Appointment {
  id: string;
  tenantId?: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  serviceId: string;
  serviceName?: string;
  barberId: string;
  barberName?: string;
  date: string;
  time: string;
  price: number;
  status: AppointmentStatus;
  origin?: AppointmentOrigin;
  notes?: string;
}

export interface BusinessHour {
  id: string;
  tenantId?: string;
  dayOfWeek: number;
  dayName: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface DashboardMetrics {
  todayAppointmentsCount: number;
  todayRevenue: number;
  todayClientsServed: number;
  occupancyRate: number;
  chairsActive: number;
  chairsTotal: number;
  dailyGoal: number;
}

