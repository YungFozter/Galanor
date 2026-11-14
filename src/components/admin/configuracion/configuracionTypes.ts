import { BusinessHour } from "@/types/models";

export type ConfiguracionTab = "horarios" | "sede" | "salon" | "servicios";

export interface SalonSettingsForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  chairsCount: number;
  onlineBookingEnabled?: boolean;
  minAdvanceBookingHours?: number;
  cancellationNoticeHours?: number;
}
