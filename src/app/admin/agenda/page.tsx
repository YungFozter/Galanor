"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Appointment, Barber, Service } from "@/types/models";
import { AgendaViewMode, AgendaFilterState } from "@/components/admin/agenda/agendaTypes";
import {
  navigateDate,
  formatDateLabel,
  formatDateISO,
  calculatePeriodKpis,
  normalizeAppointmentDate,
} from "@/components/admin/agenda/agendaUtils";
import { AgendaHeader } from "@/components/admin/agenda/AgendaHeader";
import { AgendaOverviewBar } from "@/components/admin/agenda/AgendaOverviewBar";
import { AgendaControls } from "@/components/admin/agenda/AgendaControls";
import { AgendaQueueDrawer } from "@/components/admin/agenda/AgendaQueueDrawer";
import { AgendaBlockSlotModal } from "@/components/admin/agenda/AgendaBlockSlotModal";
import { AgendaDayView } from "@/components/admin/agenda/AgendaDayView";
import { AgendaWeekView } from "@/components/admin/agenda/AgendaWeekView";
import { AgendaMonthView } from "@/components/admin/agenda/AgendaMonthView";
import { AgendaListView } from "@/components/admin/agenda/AgendaListView";
import BarberTimeline from "@/components/admin/BarberTimeline";
import { AgendaAppointmentModal } from "@/components/admin/agenda/AgendaAppointmentModal";
import { AgendaAppointmentDetailDrawer } from "@/components/admin/agenda/AgendaAppointmentDetailDrawer";
import { AgendaPrintSheet } from "@/components/admin/agenda/AgendaPrintSheet";
import { useStaffAuth } from "@/contexts/StaffAuthContext";
import { toast } from "sonner";

export default function AdminAgendaPage() {
  const { currentRole, currentBarberId, currentBarberName } = useStaffAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // View & Date state
  const [viewMode, setViewMode] = useState<AgendaViewMode>("hoy");
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());

  // Filter state
  const [filters, setFilters] = useState<AgendaFilterState>({
    barberId: "all",
    status: "all",
    origin: "all",
    searchTerm: "",
  });

  // Modal & Drawer states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [selectedSlotForNew, setSelectedSlotForNew] = useState<{
    dateStr: string;
    time: string;
    barberId: string;
  } | null>(null);
  const [selectedAppointmentDetail, setSelectedAppointmentDetail] =
    useState<Appointment | null>(null);

  // Load appointments, barbers and services scoped to tenant
  const loadData = useCallback(async () => {
    try {
      const [aptsRes, barbsRes, servsRes] = await Promise.all([
        fetch("/api/appointments").then((r) => r.json()),
        fetch("/api/barbers").then((r) => r.json()),
        fetch("/api/services").then((r) => r.json()),
      ]);

      if (Array.isArray(aptsRes)) {
        // Normalize any legacy dates
        const normalized = aptsRes.map((a: Appointment) => ({
          ...a,
          date: normalizeAppointmentDate(a.date),
        }));
        setAppointments(normalized);
      }
      if (Array.isArray(barbsRes)) setBarbers(barbsRes);
      if (Array.isArray(servsRes)) setServices(servsRes);
    } catch (err) {
      console.error("Error loading agenda data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Adapt to RBAC role changes: If role is 'barbero', focus on their schedule
  useEffect(() => {
    if (currentRole === "barbero" && currentBarberId) {
      setFilters((prev) => ({ ...prev, barberId: currentBarberId }));
    }
  }, [currentRole, currentBarberId]);

  // URL query params synchronization (deep links from /admin/clientes or /admin/equipo)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const bId = params.get("barberId") || params.get("barber");
      if (bId) {
        setFilters((prev) => ({ ...prev, barberId: bId }));
      }
      const cName = params.get("clientName");
      if (cName) {
        setFilters((prev) => ({ ...prev, searchTerm: cName }));
      }
      const view = params.get("view");
      if (view === "semana" || view === "mes" || view === "hoy" || view === "lista" || view === "cronograma") {
        setViewMode(view as AgendaViewMode);
      }
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function init() {
      await loadData();
      if (!ignore) {
        setIsLoading(false);
      }
    }
    init();

    const handleAppointmentUpdated = () => {
      loadData();
    };
    window.addEventListener("galanor:appointment-updated", handleAppointmentUpdated);

    // Periodic silent sync every 45s when tab is active
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        loadData();
      }
    }, 45000);

    return () => {
      ignore = true;
      clearInterval(interval);
      window.removeEventListener("galanor:appointment-updated", handleAppointmentUpdated);
    };
  }, [loadData]);

  // Manual fast sync
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadData();
      toast.success("Agenda sincronizada", {
        description: "Turnos y estados actualizados en tiempo real",
      });
    } catch {
      toast.error("Error al sincronizar agenda");
    } finally {
      setIsRefreshing(false);
    }
  }, [loadData]);

  // Date Navigation
  const handleNavigate = (direction: -1 | 1) => {
    setCurrentDate((prev) => navigateDate(prev, viewMode, direction));
  };

  const handleJumpToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateChange = (newDate: Date) => {
    setCurrentDate(newDate);
  };

  // Open modal for a new appointment from an empty slot click
  const handleSlotClick = (slot: { dateStr: string; time: string; barberId: string }) => {
    setEditingAppointment(null);
    setSelectedSlotForNew(slot);
    setIsModalOpen(true);
  };

  // Open modal for a new appointment from top button
  const handleOpenNewModal = () => {
    setEditingAppointment(null);
    setSelectedSlotForNew(null);
    setIsModalOpen(true);
  };

  // Open modal to edit an existing appointment
  const handleOpenEditModal = (apt: Appointment) => {
    setSelectedSlotForNew(null);
    setEditingAppointment(apt);
    setIsModalOpen(true);
  };

  // Save (Create or Update) Appointment
  const handleSaveAppointment = async (payload: Partial<Appointment>) => {
    const isUpdate = Boolean(payload.id);

    try {
      const endpoint = "/api/appointments";
      const method = isUpdate ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(isUpdate ? "Cita actualizada correctamente" : "Turno agendado con éxito", {
          description: `${payload.clientName} • ${payload.time} hrs`,
        });

        if (isUpdate) {
          setAppointments((prev) =>
            prev.map((a) => (a.id === payload.id ? { ...a, ...payload } : a))
          );
          if (selectedAppointmentDetail?.id === payload.id) {
            setSelectedAppointmentDetail((prev) => (prev ? { ...prev, ...payload } : null));
          }
        } else if (data.appointment) {
          const serv = services.find((s) => s.id === payload.serviceId);
          const barb = barbers.find((b) => b.id === payload.barberId);
          const newApt: Appointment = {
            ...data.appointment,
            serviceName: serv?.name || payload.serviceName,
            barberName: barb?.name || payload.barberName,
          };
          setAppointments((prev) => [newApt, ...prev]);
        }

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("galanor:appointment-updated"));
        }
      }
    } catch (err) {
      console.error("Error saving appointment:", err);
      toast.error("Ocurrió un error al guardar la cita");
      throw err;
    }
  };

  // Update Status (Confirmed, In Progress, Completed, Cancelled)
  const handleUpdateStatus = async (id: string, newStatus: Appointment["status"]) => {
    const targetApt = appointments.find((a) => a.id === id);
    const clientName = targetApt?.clientName || "Cliente";

    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    if (selectedAppointmentDetail?.id === id) {
      setSelectedAppointmentDetail((prev) => (prev ? { ...prev, status: newStatus } : null));
    }

    try {
      await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("galanor:appointment-updated"));
      }

      if (newStatus === "in_progress") {
        toast.info(`Turno en marcha: ${clientName} sentado en silla`, {
          description: `Servicio con ${targetApt?.barberName || "barbero"}`,
        });
      } else if (newStatus === "completed") {
        toast.success(`Cita cobrada y finalizada: ${clientName}`, {
          description: targetApt?.price
            ? `Cobro registrado: Bs. ${Number(targetApt.price).toFixed(2)}`
            : undefined,
        });
      } else if (newStatus === "cancelled") {
        toast.error(`Cita cancelada: ${clientName}`);
      } else if (newStatus === "confirmed") {
        toast(`Turno de ${clientName} en espera`);
      }
    } catch (err) {
      console.error("Error updating appointment status:", err);
      toast.error("Error al actualizar estado del turno");
    }
  };

  // Direct 1-Click Check-in: "Pasar a Silla"
  const handleCheckIn = async (appointmentId: string) => {
    await handleUpdateStatus(appointmentId, "in_progress");
  };

  // Block Slot / Chair
  const handleBlockSlot = async ({
    barberId,
    date,
    startTime,
    endTime,
    reason,
  }: {
    barberId: string;
    date: string;
    startTime: string;
    endTime: string;
    reason: string;
  }) => {
    const targetBarbers = barberId === "all" ? barbers : barbers.filter((b) => b.id === barberId);
    const defaultService = services[0] || { id: "serv-1", name: "Bloqueo Operativo" };

    for (const b of targetBarbers) {
      const payload: Partial<Appointment> = {
        clientName: `[BLOQUEO] ${reason}`,
        clientPhone: "N/A",
        serviceId: defaultService.id,
        serviceName: reason,
        barberId: b.id,
        barberName: b.name,
        date,
        time: startTime,
        price: 0,
        status: "cancelled",
        origin: "walkin",
        notes: `Horario bloqueado hasta las ${endTime}. Motivo: ${reason}`,
      };
      await handleSaveAppointment(payload);
    }
  };

  // Delete Appointment permanently
  const handleDeleteAppointment = async (id: string) => {
    const targetApt = appointments.find((a) => a.id === id);
    const clientName = targetApt?.clientName || "Cliente";

    setAppointments((prev) => prev.filter((a) => a.id !== id));
    if (selectedAppointmentDetail?.id === id) {
      setSelectedAppointmentDetail(null);
    }

    try {
      await fetch(`/api/appointments?id=${id}`, {
        method: "DELETE",
      });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("galanor:appointment-updated"));
      }
      toast.success("Turno eliminado permanentemente", {
        description: `Se eliminó la cita de ${clientName}`,
      });
    } catch (err) {
      console.error("Error deleting appointment:", err);
      toast.error("Error al eliminar la cita");
    }
  };

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const matchBarber = filters.barberId === "all" || a.barberId === filters.barberId;
      const matchStatus = filters.status === "all" || a.status === filters.status;
      const matchOrigin =
        !filters.origin ||
        filters.origin === "all" ||
        (a.origin || "web") === filters.origin;
      const matchSearch =
        !filters.searchTerm ||
        a.clientName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        a.clientPhone.includes(filters.searchTerm);
      return matchBarber && matchStatus && matchOrigin && matchSearch;
    });
  }, [appointments, filters]);

  // Dynamic KPIs for current view/filters
  const periodKpis = useMemo(() => {
    return calculatePeriodKpis(filteredAppointments, barbers.length || 3);
  }, [filteredAppointments, barbers.length]);

  const dateLabel = useMemo(() => {
    return formatDateLabel(currentDate, viewMode);
  }, [currentDate, viewMode]);

  // Live count of waiting clients for current date
  const waitingCount = useMemo(() => {
    const currentDateStr = formatDateISO(currentDate);
    return appointments.filter(
      (a) =>
        a.date === currentDateStr &&
        (a.status === "confirmed" || a.status === "pending")
    ).length;
  }, [appointments, currentDate]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header with Dynamic KPIs, StaffRoleSwitcher & View Mode Switcher */}
      <AgendaHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenNewModal={handleOpenNewModal}
        kpis={periodKpis}
        barbers={barbers}
        activeBarberName={currentRole === "barbero" ? currentBarberName : undefined}
      />

      {/* Atelier Command Center Overview: Occupancy Bar & Hourly Demand Histogram */}
      <AgendaOverviewBar
        appointments={filteredAppointments}
        barbers={barbers}
        currentDate={currentDate}
      />

      {/* Navigation Controls, Queue Toggle, Block Slot, Jump Native Date & Filters */}
      <AgendaControls
        currentDate={currentDate}
        dateLabel={dateLabel}
        viewMode={viewMode}
        onNavigate={handleNavigate}
        onJumpToday={handleJumpToday}
        onDateChange={handleDateChange}
        barbers={barbers}
        filters={filters}
        onFiltersChange={setFilters}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        waitingCount={waitingCount}
        isQueueOpen={isQueueOpen}
        onToggleQueue={() => setIsQueueOpen((prev) => !prev)}
        onOpenBlockModal={() => setIsBlockModalOpen(true)}
      />

      {/* Main View Area */}
      {isLoading ? (
        <div className="p-16 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col items-center justify-center space-y-3">
          <span className="material-symbols-outlined text-4xl text-[#f3be65] animate-spin">
            progress_activity
          </span>
          <p className="text-xs text-[#9c8f7e]">Cargando agenda operativa...</p>
        </div>
      ) : (
        <div className="transition-all duration-300">
          {viewMode === "hoy" && (
            <AgendaDayView
              currentDate={currentDate}
              barbers={barbers}
              appointments={filteredAppointments}
              selectedBarberId={filters.barberId}
              onSelectAppointment={(apt) => setSelectedAppointmentDetail(apt)}
              onSlotClick={handleSlotClick}
            />
          )}

          {viewMode === "cronograma" && (
            <BarberTimeline
              barbers={barbers}
              appointments={filteredAppointments}
              services={services}
              selectedDate={currentDate}
              onDateChange={setCurrentDate}
              hideHeaderNav={true}
              onSelectAppointment={(apt) => setSelectedAppointmentDetail(apt)}
              onSlotClick={handleSlotClick}
              onUpdateStatus={handleUpdateStatus}
            />
          )}

          {viewMode === "semana" && (
            <AgendaWeekView
              currentDate={currentDate}
              barbers={barbers}
              appointments={filteredAppointments}
              selectedBarberId={filters.barberId}
              onSelectAppointment={(apt) => setSelectedAppointmentDetail(apt)}
              onSlotClick={handleSlotClick}
              onSelectDay={(dayDate) => {
                setCurrentDate(dayDate);
                setViewMode("hoy");
              }}
            />
          )}

          {viewMode === "mes" && (
            <AgendaMonthView
              currentDate={currentDate}
              barbers={barbers}
              appointments={filteredAppointments}
              selectedBarberId={filters.barberId}
              onSelectAppointment={(apt) => setSelectedAppointmentDetail(apt)}
              onSelectDay={(dayDate) => {
                setCurrentDate(dayDate);
                setViewMode("hoy");
              }}
              onSlotClick={handleSlotClick}
            />
          )}

          {viewMode === "lista" && (
            <AgendaListView
              appointments={filteredAppointments}
              onSelectAppointment={(apt) => setSelectedAppointmentDetail(apt)}
              onUpdateStatus={handleUpdateStatus}
              onOpenEditModal={handleOpenEditModal}
              onDeleteAppointment={handleDeleteAppointment}
            />
          )}
        </div>
      )}

      {/* Floating / Docked Waiting Room Quick Drawer */}
      <AgendaQueueDrawer
        appointments={appointments}
        barbers={barbers}
        isOpen={isQueueOpen}
        onClose={() => setIsQueueOpen(false)}
        onSelectAppointment={(apt) => setSelectedAppointmentDetail(apt)}
        onCheckIn={handleCheckIn}
        currentDate={currentDate}
      />

      {/* Quick Block Time Modal */}
      <AgendaBlockSlotModal
        isOpen={isBlockModalOpen}
        onClose={() => setIsBlockModalOpen(false)}
        barbers={barbers}
        currentDate={currentDate}
        onBlockSlot={handleBlockSlot}
      />

      {/* Appointment Creation / Edit Modal */}
      <AgendaAppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        barbers={barbers}
        services={services}
        existingAppointments={appointments}
        editingAppointment={editingAppointment}
        initialSlot={selectedSlotForNew}
        onSave={handleSaveAppointment}
      />

      {/* Appointment Detail Centered Modal (PC) / Bottom Sheet (Mobile) */}
      <AgendaAppointmentDetailDrawer
        appointment={selectedAppointmentDetail}
        barbers={barbers}
        onClose={() => setSelectedAppointmentDetail(null)}
        onUpdateStatus={handleUpdateStatus}
        onEdit={(apt) => handleOpenEditModal(apt)}
        onDelete={handleDeleteAppointment}
      />

      {/* Printable Sheet for Physical Reception / Barbers */}
      <AgendaPrintSheet
        appointments={filteredAppointments}
        dateLabel={dateLabel}
        barbers={barbers}
      />
    </div>
  );
}
