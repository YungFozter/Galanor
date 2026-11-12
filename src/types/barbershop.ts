import { AppointmentStatus, AppointmentOrigin, Barber } from "./models";
export type { AppointmentStatus, AppointmentOrigin, Barber } from "./models";

export type ServiceCategory = "all" | "haircut" | "beard" | "combo" | "treatment";

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  category: ServiceCategory;
  popular?: boolean;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  tenantId?: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  serviceId: string;
  serviceName: string;
  barberId: string;
  barberName: string;
  date: string;
  time: string;
  price: number;
  status: AppointmentStatus;
  origin?: AppointmentOrigin;
  notes?: string;
}

