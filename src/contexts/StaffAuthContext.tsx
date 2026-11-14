"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { StaffRole, RoleCapabilities, ROLE_CAPABILITIES } from "@/types/barberTeam";

interface StaffAuthContextType {
  currentRole: StaffRole;
  currentBarberId: string;
  currentBarberName: string;
  capabilities: RoleCapabilities;
  isJefe: boolean;
  isRecepcion: boolean;
  isBarbero: boolean;
  setStaffRole: (role: StaffRole, barberId?: string, barberName?: string) => void;
}

const StaffAuthContext = createContext<StaffAuthContextType | undefined>(undefined);

const STORAGE_KEY_ROLE = "galanor_staff_simulated_role";
const STORAGE_KEY_BARBER_ID = "galanor_staff_simulated_barber_id";
const STORAGE_KEY_BARBER_NAME = "galanor_staff_simulated_barber_name";

export const StaffAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentRole, setCurrentRole] = useState<StaffRole>("jefe");
  const [currentBarberId, setCurrentBarberId] = useState<string>("barb-1");
  const [currentBarberName, setCurrentBarberName] = useState<string>("Matías Gallegos");
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedRole = localStorage.getItem(STORAGE_KEY_ROLE) as StaffRole | null;
      const savedBarberId = localStorage.getItem(STORAGE_KEY_BARBER_ID);
      const savedBarberName = localStorage.getItem(STORAGE_KEY_BARBER_NAME);

      if (savedRole && (savedRole === "jefe" || savedRole === "recepcion" || savedRole === "barbero")) {
        setCurrentRole(savedRole);
      }
      if (savedBarberId) setCurrentBarberId(savedBarberId);
      if (savedBarberName) setCurrentBarberName(savedBarberName);
    } catch {
      // Ignorar si localStorage no está disponible
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const setStaffRole = (role: StaffRole, barberId?: string, barberName?: string) => {
    setCurrentRole(role);
    try {
      localStorage.setItem(STORAGE_KEY_ROLE, role);
    } catch {}

    if (barberId) {
      setCurrentBarberId(barberId);
      try {
        localStorage.setItem(STORAGE_KEY_BARBER_ID, barberId);
      } catch {}
    }
    if (barberName) {
      setCurrentBarberName(barberName);
      try {
        localStorage.setItem(STORAGE_KEY_BARBER_NAME, barberName);
      } catch {}
    }
  };

  const capabilities = ROLE_CAPABILITIES[currentRole] || ROLE_CAPABILITIES.jefe;

  return (
    <StaffAuthContext.Provider
      value={{
        currentRole,
        currentBarberId,
        currentBarberName,
        capabilities,
        isJefe: currentRole === "jefe",
        isRecepcion: currentRole === "recepcion",
        isBarbero: currentRole === "barbero",
        setStaffRole,
      }}
    >
      {children}
    </StaffAuthContext.Provider>
  );
};

export function useStaffAuth(): StaffAuthContextType {
  const context = useContext(StaffAuthContext);
  if (!context) {
    // Retorno seguro en caso de renderizado fuera del Provider
    return {
      currentRole: "jefe",
      currentBarberId: "barb-1",
      currentBarberName: "Matías Gallegos",
      capabilities: ROLE_CAPABILITIES.jefe,
      isJefe: true,
      isRecepcion: false,
      isBarbero: false,
      setStaffRole: () => {},
    };
  }
  return context;
}
