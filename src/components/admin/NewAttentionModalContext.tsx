"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Barber, Service, Appointment } from "@/types/models";

export type AttentionModalTab = "walkin" | "scheduled";

interface OpenModalOptions {
  tab?: AttentionModalTab;
  initialSlot?: {
    dateStr: string;
    time: string;
    barberId: string;
  };
  editingAppointment?: Appointment | null;
}

interface NewAttentionModalContextType {
  isOpen: boolean;
  activeTab: AttentionModalTab;
  barbers: Barber[];
  services: Service[];
  editingAppointment: Appointment | null;
  initialSlot: { dateStr: string; time: string; barberId: string } | null;
  openModal: (options?: OpenModalOptions) => void;
  closeModal: () => void;
  setActiveTab: (tab: AttentionModalTab) => void;
  refreshCatalog: () => Promise<void>;
}

const NewAttentionModalContext = createContext<NewAttentionModalContextType | undefined>(undefined);

export function NewAttentionModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AttentionModalTab>("walkin");
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [initialSlot, setInitialSlot] = useState<{ dateStr: string; time: string; barberId: string } | null>(null);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const refreshCatalog = useCallback(async () => {
    try {
      const [barbsRes, servsRes] = await Promise.all([
        fetch("/api/barbers").then((r) => r.json()),
        fetch("/api/services").then((r) => r.json()),
      ]);
      if (Array.isArray(barbsRes)) setBarbers(barbsRes);
      if (Array.isArray(servsRes)) setServices(servsRes);
    } catch (err) {
      console.error("Error cargando barberos y servicios para Nueva Atención:", err);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function loadCatalog() {
      try {
        const [barbsRes, servsRes] = await Promise.all([
          fetch("/api/barbers").then((r) => r.json()),
          fetch("/api/services").then((r) => r.json()),
        ]);
        if (!ignore) {
          if (Array.isArray(barbsRes)) setBarbers(barbsRes);
          if (Array.isArray(servsRes)) setServices(servsRes);
        }
      } catch (err) {
        console.error("Error cargando barberos y servicios para Nueva Atención:", err);
      }
    }
    loadCatalog();
    return () => {
      ignore = true;
    };
  }, []);

  const openModal = useCallback((options?: OpenModalOptions) => {
    if (options?.tab) {
      setActiveTab(options.tab);
    } else {
      setActiveTab("walkin");
    }
    setEditingAppointment(options?.editingAppointment || null);
    setInitialSlot(options?.initialSlot || null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEditingAppointment(null);
    setInitialSlot(null);
  }, []);

  // Global event bridge to ensure zero coupling and 100% resilience across all components
  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const customEvent = e as CustomEvent<OpenModalOptions | undefined>;
      openModal(customEvent.detail);
    };
    const handleCloseEvent = () => {
      closeModal();
    };
    window.addEventListener("galanor:open-attention-modal", handleOpenEvent);
    window.addEventListener("galanor:close-attention-modal", handleCloseEvent);
    return () => {
      window.removeEventListener("galanor:open-attention-modal", handleOpenEvent);
      window.removeEventListener("galanor:close-attention-modal", handleCloseEvent);
    };
  }, [openModal, closeModal]);

  return (
    <NewAttentionModalContext.Provider
      value={{
        isOpen,
        activeTab,
        barbers,
        services,
        editingAppointment,
        initialSlot,
        openModal,
        closeModal,
        setActiveTab,
        refreshCatalog,
      }}
    >
      {children}
    </NewAttentionModalContext.Provider>
  );
}

export function openNewAttentionModal(options?: OpenModalOptions) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("galanor:open-attention-modal", { detail: options })
    );
  }
}

export function useNewAttentionModal() {
  const context = useContext(NewAttentionModalContext);
  if (!context) {
    // Resilient fallback: never crash if context is momentarily unmounted or during HMR
    return {
      isOpen: false,
      activeTab: "walkin" as AttentionModalTab,
      barbers: [],
      services: [],
      editingAppointment: null,
      initialSlot: null,
      openModal: (options?: OpenModalOptions) => {
        openNewAttentionModal(options);
      },
      closeModal: () => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("galanor:close-attention-modal"));
        }
      },
      setActiveTab: () => {},
      refreshCatalog: async () => {},
    };
  }
  return context;
}
