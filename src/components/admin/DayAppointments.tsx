"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Appointment, Barber, Service, AppointmentOrigin } from "@/types/models";
import { formatPrice } from "@/lib/utils";
import { useIsMounted, getAppointmentDelay } from "@/components/admin/agenda/agendaUtils";

interface DayAppointmentsProps {
  appointments: Appointment[];
  barbers?: Barber[];
  services?: Service[];
  onUpdateStatus: (id: string, newStatus: Appointment["status"]) => Promise<void> | void;
  onUpdateAppointment?: (appointment: Appointment) => Promise<void> | void;
}

type AppointmentFilter = "all" | "in_progress" | "pending" | "delayed" | "completed" | "cancelled";

const TIME_OPTIONS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:15", "12:30", "13:00", "13:30", "14:00",
  "14:30", "15:00", "15:30", "16:00", "16:30", "17:00",
  "17:30", "18:00", "18:30", "19:00", "19:30", "20:00",
  "20:30", "21:00"
];

export default function DayAppointments({
  appointments,
  barbers = [],
  services = [],
  onUpdateStatus,
  onUpdateAppointment,
}: DayAppointmentsProps) {
  const [filter, setFilter] = useState<AppointmentFilter>("all");
  const [sortMode, setSortMode] = useState<"smart" | "time">("smart");
  const [showFinished, setShowFinished] = useState<boolean>(true);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [menuPlacement, setMenuPlacement] = useState<Record<string, "up" | "down">>({});
  const [isUpdatingId, setIsUpdatingId] = useState<string | null>(null);
  const isMounted = useIsMounted();

  // Quick Edit Modal State
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);

  // Form states for the modal
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editServiceId, setEditServiceId] = useState("");
  const [editBarberId, setEditBarberId] = useState("");
  const [editTime, setEditTime] = useState("10:00");
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<Appointment["status"]>("confirmed");
  const [editOrigin, setEditOrigin] = useState<AppointmentOrigin>("web");
  const [editNotes, setEditNotes] = useState("");

  // Lock background scroll when quick edit modal is open (both PC and mobile)
  useEffect(() => {
    if (!editingAppointment) return;

    // Handle Escape key to close modal
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditingAppointment(null);
      }
    };

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    // Prevent desktop layout shift when scrollbar disappears
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editingAppointment]);

  // Close dropdown menu when clicking outside
  useEffect(() => {
    if (!activeMenuId) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-menu-container]")) {
        setActiveMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeMenuId]);

  const handleToggleMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    aptId: string,
    index: number,
    total: number
  ) => {
    e.stopPropagation();
    if (activeMenuId === aptId) {
      setActiveMenuId(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const MENU_HEIGHT = 220; // approximate height of dropdown with 4-5 items

    // Open UP if space below is limited or if it's among the last 2 items in the list
    const shouldOpenUp = spaceBelow < MENU_HEIGHT || (total > 2 && index >= total - 2);

    setMenuPlacement((prev) => ({
      ...prev,
      [aptId]: shouldOpenUp ? "up" : "down",
    }));

    setActiveMenuId(aptId);
  };

  // Delayed appointments count (Fase 5: Detector Automático de Retraso >= 15 min)
  const delayedAppointments = appointments.filter((apt) => {
    const delay = getAppointmentDelay(apt.time, apt.date, apt.status, isMounted);
    return delay.isDelayed;
  });
  const delayedCount = delayedAppointments.length;

  // Status counters
  const counts = {
    all: appointments.length,
    in_progress: appointments.filter((a) => a.status === "in_progress").length,
    pending: appointments.filter((a) => a.status === "confirmed" || a.status === "pending").length,
    delayed: delayedCount,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
  };

  // Filtered list
  const filteredAppointments = appointments.filter((a) => {
    if (filter === "all") return true;
    if (filter === "in_progress") return a.status === "in_progress";
    if (filter === "delayed") {
      const delay = getAppointmentDelay(a.time, a.date, a.status, isMounted);
      return delay.isDelayed;
    }
    if (filter === "pending") return a.status === "confirmed" || a.status === "pending";
    if (filter === "completed") return a.status === "completed";
    if (filter === "cancelled") return a.status === "cancelled";
    return true;
  });

  // Helper to get priority score for queue prioritization (Fase 6: Priorización de la Cola Activa)
  const getAppointmentPriority = (apt: Appointment): number => {
    // 0: En Silla (Actualmente en atención - Máxima prioridad operativa)
    if (apt.status === "in_progress") return 0;

    // 1: Demorado (Requiere atención o contacto urgente de recepción)
    const delay = getAppointmentDelay(apt.time, apt.date, apt.status, isMounted);
    if (delay.isDelayed) return 1;

    // 2: Próximos turnos / En espera de ser llamados
    if (apt.status === "confirmed" || apt.status === "pending") return 2;

    // 3: Atendidos / Cobrados (Historial ya concluido de la jornada)
    if (apt.status === "completed") return 3;

    // 4: Cancelados
    return 4;
  };

  // Sorted list based on active sortMode
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    if (sortMode === "smart") {
      const pA = getAppointmentPriority(a);
      const pB = getAppointmentPriority(b);
      if (pA !== pB) return pA - pB;
    }
    // Sort by time within same priority tier or in chronological mode
    const [hA, mA] = (a.time || "00:00").split(":").map(Number);
    const [hB, mB] = (b.time || "00:00").split(":").map(Number);
    return (hA * 60 + (mA || 0)) - (hB * 60 + (mB || 0));
  });

  // Active Queue vs Finished partitioning (for "Todos" smart view)
  const activeAppointments = sortedAppointments.filter(
    (a) => a.status === "in_progress" || a.status === "confirmed" || a.status === "pending"
  );
  const finishedAppointments = sortedAppointments.filter(
    (a) => a.status === "completed" || a.status === "cancelled"
  );
  const finishedRevenue = finishedAppointments
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  // Identify current or next upcoming appointment (hydration safe)
  let activeOrNextAppointmentId: string | null = null;
  // If there is any client currently in progress, highlight that one first
  const inProgressApt = appointments.find((a) => a.status === "in_progress");
  if (inProgressApt) {
    activeOrNextAppointmentId = inProgressApt.id;
  } else if (isMounted) {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const pendingAppointments = appointments
      .filter((a) => a.status === "confirmed" || a.status === "pending")
      .map((a) => {
        const [h, m] = (a.time || "00:00").split(":").map(Number);
        const slotMinutes = (h || 0) * 60 + (m || 0);
        return { ...a, slotMinutes };
      })
      .sort((a, b) => a.slotMinutes - b.slotMinutes);

    const currentSlot = pendingAppointments.find(
      (a) => Math.abs(a.slotMinutes - currentMinutes) <= 35
    );
    if (currentSlot) {
      activeOrNextAppointmentId = currentSlot.id;
    } else {
      const nextSlot = pendingAppointments.find((a) => a.slotMinutes > currentMinutes);
      if (nextSlot) {
        activeOrNextAppointmentId = nextSlot.id;
      } else if (pendingAppointments.length > 0) {
        activeOrNextAppointmentId = pendingAppointments[0].id;
      }
    }
  }

  const handleStatusChange = async (id: string, newStatus: Appointment["status"]) => {
    setIsUpdatingId(id);
    setActiveMenuId(null);
    try {
      await onUpdateStatus(id, newStatus);
    } finally {
      setIsUpdatingId(null);
    }
  };

  const getWhatsAppLink = (apt: Appointment) => {
    // Fase 3: Solo mostrar recordatorio en citas pendientes (se oculta en completadas, cobradas, canceladas y en atencion)
    if (apt.status === "completed" || apt.status === "cancelled" || apt.status === "in_progress") {
      return null;
    }
    if (!apt.clientPhone) return null;
    const cleanPhone = apt.clientPhone.replace(/\D/g, "");
    if (!cleanPhone) return null;

    // Fase 5: Mensaje personalizado para clientes con retraso
    const delay = getAppointmentDelay(apt.time, apt.date, apt.status, isMounted);
    if (delay.isDelayed) {
      const message = `Hola ${apt.clientName}, te escribimos de Galanor Barber Studio. Tu cita de hoy estaba programada para las ${apt.time} (${apt.serviceName || "Servicio"}). ¿Todo en orden con tu llegada? ¡Te estamos esperando!`;
      return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    }

    const message = `Hola ${apt.clientName}, te recordamos tu cita en la barbería para hoy a las ${apt.time} (${apt.serviceName || "Corte de cabello"}). ¡Te esperamos!`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const handleOpenEditModal = (apt: Appointment) => {
    setActiveMenuId(null);
    setEditingAppointment(apt);
    setEditName(apt.clientName);
    setEditPhone(apt.clientPhone || "");
    setEditServiceId(apt.serviceId || "");
    setEditBarberId(apt.barberId || "");
    setEditTime(apt.time || "10:00");
    setEditPrice(Number(apt.price) || 0);
    setEditStatus(apt.status);
    setEditOrigin(apt.origin || (apt.clientPhone === "N/A" || apt.clientName?.toLowerCase().includes("mostrador") ? "walkin" : "web"));
    setEditNotes(apt.notes || "");
  };

  const handleServiceSelectChange = (newServiceId: string) => {
    setEditServiceId(newServiceId);
    const serv = services.find((s) => s.id === newServiceId);
    if (serv) {
      setEditPrice(serv.price);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAppointment) return;

    setIsSavingEdit(true);
    const serv = services.find((s) => s.id === editServiceId);
    const barb = barbers.find((b) => b.id === editBarberId);

    const updatedAppointment: Appointment = {
      ...editingAppointment,
      clientName: editName.trim(),
      clientPhone: editPhone.trim(),
      serviceId: editServiceId,
      serviceName: serv?.name || editingAppointment.serviceName,
      barberId: editBarberId,
      barberName: barb?.name || editingAppointment.barberName,
      time: editTime,
      price: Number(editPrice) || 0,
      status: editStatus,
      origin: editOrigin,
      notes: editNotes.trim() || undefined,
    };

    try {
      if (onUpdateAppointment) {
        await onUpdateAppointment(updatedAppointment);
      } else {
        await fetch("/api/appointments", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedAppointment),
        });
      }
      setEditingAppointment(null);
    } catch (err) {
      console.error("Error saving appointment edits:", err);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const renderAppointmentCard = (apt: Appointment, index: number, total: number) => {
    const isHighlighted = apt.id === activeOrNextAppointmentId;
    const isMenuOpen = activeMenuId === apt.id;
    const isUpdating = isUpdatingId === apt.id;
    const waLink = getWhatsAppLink(apt);
    const placement =
      menuPlacement[apt.id] || (total > 2 && index >= total - 2 ? "up" : "down");

    const isInProgress = apt.status === "in_progress";
    const isPending = apt.status === "confirmed" || apt.status === "pending";
    const isCompleted = apt.status === "completed";
    const isCancelled = apt.status === "cancelled";

    // Fase 5: Detector Automático de Retraso (>= 15 min de retraso en citas pendientes hoy)
    const delayInfo = getAppointmentDelay(apt.time, apt.date, apt.status, isMounted);
    const isDelayed = delayInfo.isDelayed;

    const isWalkin =
      apt.origin === "walkin" ||
      apt.clientPhone === "N/A" ||
      apt.clientName?.toLowerCase().includes("mostrador");
    const isPhone = apt.origin === "phone";

    return (
      <div
        key={apt.id}
        style={{ zIndex: isMenuOpen ? 50 : 1 }}
        className={`transition-colors duration-150 relative rounded-2xl p-4 bg-[#201f21]/80 border border-[#4f4537]/35 shadow-md flex flex-col gap-3.5 sm:rounded-none sm:p-5 sm:bg-transparent sm:border-0 sm:shadow-none sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:hover:bg-[#201f21]/60 last:sm:rounded-b-2xl ${
          isInProgress
            ? "border-l-4 border-l-[#f3be65] ring-1 ring-[#f3be65]/50 bg-gradient-to-r from-[#2c2214] via-[#201f21] to-[#201f21]"
            : isDelayed
            ? "border-l-4 border-l-[#ef4444] ring-1 ring-[#ef4444]/45 bg-gradient-to-r from-[#2c1313]/60 via-[#201f21] to-[#201f21]"
            : isHighlighted && isPending
            ? "border-l-4 border-l-[#f59e0b] ring-1 ring-[#f59e0b]/35 bg-gradient-to-r from-[#241e16] via-[#201f21] to-[#201f21]"
            : isCompleted
            ? "border-l-4 border-l-[#22c55e]/50 sm:border-l-0 opacity-85"
            : isPending
            ? "border-l-4 border-l-[#f59e0b]/50 sm:border-l-0"
            : "border-l-4 border-l-[#ef4444]/40 sm:border-l-0 opacity-70"
        }`}
      >
        {/* Upper Level: Time Badge + Client & Service Info (+ Menu button on mobile) */}
        <div className="flex items-start sm:items-center justify-between sm:justify-start gap-3.5 w-full sm:w-auto">
          <div className="flex items-start sm:items-center gap-3.5">
            {/* Time Badge */}
            <div className="flex flex-col items-center">
              <div
                className={`w-14 sm:w-16 text-center font-mono font-bold text-xs sm:text-sm py-1.5 sm:py-2 rounded-xl border transition-all ${
                  isInProgress
                    ? "text-[#f3be65] bg-[#2a2215] border-[#f3be65]/60 shadow-[0_0_12px_rgba(243,190,101,0.25)]"
                    : isDelayed
                    ? "text-[#f87171] bg-[#2a1414] border-[#ef4444]/50 shadow-[0_0_12px_rgba(239,68,68,0.25)]"
                    : isHighlighted
                    ? "text-[#f59e0b] bg-[#221c13] border-[#f59e0b]/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]"
                    : "text-[#d3c4b2] bg-[#131315] border-[#4f4537]/30"
                }`}
              >
                {apt.time}
              </div>
              {isInProgress ? (
                <span className="text-[9px] sm:text-[10px] text-[#f3be65] font-semibold mt-1 tracking-tight uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping"></span>
                  En Silla
                </span>
              ) : isDelayed ? (
                <span className="text-[9px] sm:text-[10px] text-[#f87171] font-semibold mt-1 tracking-tight uppercase flex items-center gap-0.5 animate-pulse">
                  <span className="material-symbols-outlined text-[11px]">schedule</span>
                  Atrasado
                </span>
              ) : isHighlighted && isPending ? (
                <span className="text-[9px] sm:text-[10px] text-[#f59e0b] font-semibold mt-1 tracking-tight uppercase">
                  Siguiente
                </span>
              ) : null}
            </div>

            {/* Client and Service metadata */}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-[#e5e1e4] text-sm sm:text-base">
                  {apt.clientName}
                </span>
                {apt.clientPhone && apt.clientPhone !== "N/A" && (
                  <span className="text-xs text-[#9c8f7e] font-mono hidden sm:inline">
                    ({apt.clientPhone})
                  </span>
                )}

                {/* Origin Badge */}
                {isWalkin ? (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f3be65]/15 text-[#f3be65] border border-[#f3be65]/35 tracking-tight shadow-sm"
                    title="Cliente presencial por orden de llegada (Walk-in)"
                  >
                    <span className="material-symbols-outlined text-[12px]">bolt</span>
                    <span>Presencial</span>
                  </span>
                ) : isPhone ? (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#c084fc]/15 text-[#c084fc] border border-[#c084fc]/35 tracking-tight shadow-sm"
                    title="Reserva tomada por llamada telefónica"
                  >
                    <span className="material-symbols-outlined text-[12px]">call</span>
                    <span>Llamada</span>
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 tracking-tight shadow-sm"
                    title="Cita agendada previamente por la web"
                  >
                    <span className="material-symbols-outlined text-[12px]">language</span>
                    <span>Cita Web</span>
                  </span>
                )}
              </div>

              <div className="text-xs text-[#9c8f7e] flex items-center gap-2 mt-0.5 sm:mt-1 flex-wrap">
                <span className="text-[#d3c4b2] font-medium">{apt.serviceName}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-[#f3be65]">
                  <span className="material-symbols-outlined text-[14px]">person</span>
                  <span>{apt.barberName}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Quick Menu trigger */}
          <div
            className="sm:hidden relative"
            data-menu-container
            style={{ zIndex: isMenuOpen ? 60 : "auto" }}
          >
            <button
              onClick={(e) => handleToggleMenu(e, apt.id, index, total)}
              className="w-8 h-8 rounded-xl bg-[#18181a] hover:bg-[#252426] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/30 flex items-center justify-center transition-colors"
              title="Opciones de la cita"
            >
              <span className="material-symbols-outlined text-[18px]">more_vert</span>
            </button>

            {/* Mobile Dropdown Menu */}
            {isMenuOpen && (
              <div
                style={{ zIndex: 70 }}
                className={`absolute right-0 w-48 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/60 shadow-[0_14px_40px_rgba(0,0,0,0.95)] py-1.5 text-xs animate-fade-in ${
                  placement === "up" ? "bottom-full mb-1.5 origin-bottom-right" : "top-full mt-1.5 origin-top-right"
                }`}
              >
                <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#9c8f7e] tracking-wider border-b border-[#4f4537]/20">
                  Gestionar Cita
                </div>

                <button
                  onClick={() => handleOpenEditModal(apt)}
                  className="w-full text-left px-3 py-2 hover:bg-[#2a2a2c] text-[#f3be65] flex items-center gap-2 font-medium"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span>
                  Editar Cita
                </button>

                {isPending && (
                  <button
                    onClick={() => handleStatusChange(apt.id, "in_progress")}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f3be65] flex items-center gap-2 font-medium"
                  >
                    <span className="material-symbols-outlined text-[15px]">play_arrow</span>
                    Iniciar Atención (En Silla)
                  </button>
                )}

                {!isCompleted && (
                  <button
                    onClick={() => handleStatusChange(apt.id, "completed")}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#22c55e] flex items-center gap-2 font-medium"
                  >
                    <span className="material-symbols-outlined text-[14px]">payments</span>
                    Cobrar / Finalizar
                  </button>
                )}

                {(isInProgress || isCompleted) && (
                  <button
                    onClick={() => handleStatusChange(apt.id, "confirmed")}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f59e0b] flex items-center gap-2 font-medium"
                  >
                    <span className="material-symbols-outlined text-[14px]">schedule</span>
                    Volver a Espera
                  </button>
                )}

                {!isCancelled && (
                  <button
                    onClick={() => handleStatusChange(apt.id, "cancelled")}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f87171] flex items-center gap-2 font-medium"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                    Cancelar Turno
                  </button>
                )}

                <div className="my-1 border-t border-[#4f4537]/20"></div>

                <Link
                  href={`/admin/agenda`}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#d3c4b2] hover:text-[#e5e1e4] flex items-center gap-2 transition-colors font-medium"
                >
                  <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                  Ver en Calendario
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Lower Level: Price, Status Pill, and Actions */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
          {/* Price */}
          <span className="font-bold text-[#e5e1e4] text-base sm:text-base tracking-tight font-mono">
            {formatPrice(apt.price)}
          </span>

          {/* Status, Primary Action and Controls */}
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-semibold border transition-all ${
                isInProgress
                  ? "bg-[#f3be65]/20 text-[#f3be65] border-[#f3be65]/40 shadow-[0_0_10px_rgba(243,190,101,0.25)]"
                  : isDelayed
                  ? "bg-[#ef4444]/20 text-[#f87171] border-[#ef4444]/45 shadow-[0_0_10px_rgba(239,68,68,0.25)]"
                  : isPending
                  ? "bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]"
                  : isCompleted
                  ? "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30 shadow-[0_0_8px_rgba(34,197,94,0.15)]"
                  : "bg-[#ef4444]/15 text-[#f87171] border-[#ef4444]/30"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isInProgress
                    ? "bg-[#f3be65] animate-ping"
                    : isDelayed
                    ? "bg-[#ef4444] animate-ping"
                    : isPending
                    ? "bg-[#f59e0b]"
                    : isCompleted
                    ? "bg-[#22c55e]"
                    : "bg-[#ef4444]"
                }`}
              ></span>
              <span>
                {isInProgress
                  ? "En Atención"
                  : isDelayed
                  ? `Demorado (${delayInfo.label})`
                  : isPending
                  ? apt.status === "confirmed"
                    ? "Confirmada"
                    : "En Espera"
                  : isCompleted
                  ? "Atendida"
                  : "Cancelada"}
              </span>
            </span>

            {/* Primary Action 1: ATENDER (if pending) */}
            {isPending && (
              <button
                onClick={() => handleStatusChange(apt.id, "in_progress")}
                disabled={isUpdating}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#f3be65]/20 hover:bg-[#f3be65]/30 text-[#f3be65] border border-[#f3be65]/40 text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-50 active:scale-95 cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(243,190,101,0.25)]"
                title="Iniciar atención y sentar al cliente en la silla del barbero"
              >
                <span className="material-symbols-outlined text-[15px]">play_arrow</span>
                <span>Atender</span>
              </button>
            )}

            {/* Primary Action 2: COBRAR / FINALIZAR (if in progress) */}
            {isInProgress && (
              <button
                onClick={() => handleStatusChange(apt.id, "completed")}
                disabled={isUpdating}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#22c55e]/20 hover:bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/40 text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-50 active:scale-95 cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(34,197,94,0.25)]"
                title="Completar servicio, liberar silla y registrar cobro en caja"
              >
                <span className="material-symbols-outlined text-[15px]">payments</span>
                <span className="hidden sm:inline">Cobrar / Finalizar</span>
                <span className="sm:hidden">Cobrar</span>
              </button>
            )}

            {/* WhatsApp Shortcut */}
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  isDelayed
                    ? "bg-[#ef4444]/15 hover:bg-[#25D366]/20 text-[#f87171] hover:text-[#25D366] border border-[#ef4444]/40 hover:border-[#25D366]/40 shadow-sm"
                    : "bg-[#201f21] hover:bg-[#25D366]/20 text-[#9c8f7e] hover:text-[#25D366] border border-[#4f4537]/25 hover:border-[#25D366]/40"
                }`}
                title={
                  isDelayed
                    ? `Contactar a ${apt.clientName} por retraso de ${delayInfo.label}`
                    : "Enviar recordatorio por WhatsApp"
                }
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
              </a>
            )}

            {/* Desktop Quick Options Menu */}
            <div
              className="relative hidden sm:block"
              data-menu-container
              style={{ zIndex: isMenuOpen ? 60 : "auto" }}
            >
              <button
                onClick={(e) => handleToggleMenu(e, apt.id, index, total)}
                className="w-8 h-8 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#e5e1e4] border border-[#4f4537]/25 flex items-center justify-center transition-colors"
                title="Más opciones del turno"
              >
                <span className="material-symbols-outlined text-[17px]">more_vert</span>
              </button>

              {/* Desktop Dropdown Menu */}
              {isMenuOpen && (
                <div
                  style={{ zIndex: 70 }}
                  className={`absolute right-0 w-48 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/60 shadow-[0_14px_40px_rgba(0,0,0,0.95)] py-1.5 text-xs animate-fade-in ${
                    placement === "up" ? "bottom-full mb-1.5 origin-bottom-right" : "top-full mt-1.5 origin-top-right"
                  }`}
                >
                  <div className="px-3 py-1 text-[10px] uppercase font-semibold text-[#9c8f7e] tracking-wider border-b border-[#4f4537]/20">
                    Gestionar Cita
                  </div>

                  <button
                    onClick={() => handleOpenEditModal(apt)}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f3be65] flex items-center gap-2 font-medium"
                  >
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                    Editar Cita
                  </button>

                  {isPending && (
                    <button
                      onClick={() => handleStatusChange(apt.id, "in_progress")}
                      className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f3be65] flex items-center gap-2 font-medium"
                    >
                      <span className="material-symbols-outlined text-[15px]">play_arrow</span>
                      Iniciar Atención (En Silla)
                    </button>
                  )}

                  {!isCompleted && (
                    <button
                      onClick={() => handleStatusChange(apt.id, "completed")}
                      className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#22c55e] flex items-center gap-2 font-medium"
                    >
                      <span className="material-symbols-outlined text-[14px]">payments</span>
                      Cobrar / Finalizar
                    </button>
                  )}

                  {(isInProgress || isCompleted) && (
                    <button
                      onClick={() => handleStatusChange(apt.id, "confirmed")}
                      className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f59e0b] flex items-center gap-2 font-medium"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        schedule
                      </span>
                      Volver a Espera
                    </button>
                  )}

                  {!isCancelled && (
                    <button
                      onClick={() => handleStatusChange(apt.id, "cancelled")}
                      className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#f87171] flex items-center gap-2 font-medium"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                      Cancelar Turno
                    </button>
                  )}

                  <div className="my-1 border-t border-[#4f4537]/20"></div>

                  <Link
                    href={`/admin/agenda`}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#2a2a2c] text-[#d3c4b2] hover:text-[#e5e1e4] flex items-center gap-2 transition-colors font-medium"
                  >
                    <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                    Ver en Calendario
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-lg relative">
      {/* Header with Title and Filter Chips */}
      <div className="p-4 sm:p-5 border-b border-[#4f4537]/20 rounded-t-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
              calendar_view_day
            </span>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4]">
              Turnos del Día ({appointments.length})
            </h3>
          </div>
          <p className="text-xs text-[#9c8f7e] mt-0.5" suppressHydrationWarning>
            Control de turnos, orden de llegada y clientes en espera hoy
          </p>
        </div>

        {/* Filter Pills & Calendar Link */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex p-1 bg-[#201f21] rounded-xl border border-[#4f4537]/20">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "all"
                  ? "bg-[#2a2a2c] text-[#f3be65] font-semibold shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              Todos ({counts.all})
            </button>
            <button
              onClick={() => setFilter("in_progress")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "in_progress"
                  ? "bg-[#f3be65]/20 text-[#f3be65] font-semibold border border-[#f3be65]/40 shadow-sm"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65] animate-ping"></span>
              En Silla ({counts.in_progress})
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "pending"
                  ? "bg-[#f59e0b]/20 text-[#f59e0b] font-semibold border border-[#f59e0b]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]"></span>
              <span>Por Atender ({counts.pending})</span>
            </button>
            {counts.delayed > 0 && (
              <button
                onClick={() => setFilter("delayed")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  filter === "delayed"
                    ? "bg-[#ef4444]/25 text-[#f87171] font-semibold border border-[#ef4444]/50 shadow-sm"
                    : "text-[#f87171]/90 hover:text-[#f87171] hover:bg-[#ef4444]/10"
                }`}
                title="Filtrar citas con retraso superior a 15 minutos"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-ping"></span>
                <span>Demorados ({counts.delayed})</span>
              </button>
            )}
            <button
              onClick={() => setFilter("completed")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "completed"
                  ? "bg-[#22c55e]/20 text-[#22c55e] font-semibold border border-[#22c55e]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
              Atendidas ({counts.completed})
            </button>
            <button
              onClick={() => setFilter("cancelled")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === "cancelled"
                  ? "bg-[#ef4444]/20 text-[#f87171] font-semibold border border-[#ef4444]/30"
                  : "text-[#9c8f7e] hover:text-[#e5e1e4]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]"></span>
              Canceladas ({counts.cancelled})
            </button>
          </div>

          {/* Prioritization Mode Toggle (Fase 6: Priorización de la Cola Activa) */}
          <button
            onClick={() => setSortMode(sortMode === "smart" ? "time" : "smart")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              sortMode === "smart"
                ? "bg-[#f3be65]/15 text-[#f3be65] border-[#f3be65]/40 hover:bg-[#f3be65]/25 shadow-sm"
                : "bg-[#201f21] text-[#9c8f7e] border-[#4f4537]/30 hover:text-[#e5e1e4]"
            }`}
            title={
              sortMode === "smart"
                ? "Prioridad Inteligente Activa: En Silla y Demorados primero. Clic para ordenar por hora."
                : "Orden Cronológico Activo: 09:00 a 21:00. Clic para activar Prioridad Inteligente."
            }
          >
            <span className="material-symbols-outlined text-[15px]">
              {sortMode === "smart" ? "bolt" : "schedule"}
            </span>
            <span className="hidden sm:inline">
              {sortMode === "smart" ? "Cola Priorizada" : "Por Hora"}
            </span>
          </button>

          <Link
            href="/admin/agenda"
            className="text-xs text-[#f3be65] hover:text-[#ffb77b] hover:underline flex items-center gap-1 px-2.5 py-1.5 font-medium transition-colors"
          >
            <span>Ver agenda completa</span>
            <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Appointments List Body: "Card Islands" on Mobile, Tabular Rows on Desktop */}
      {sortedAppointments.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <span className="material-symbols-outlined text-[#4f4537] text-[42px] block mb-2">
            event_busy
          </span>
          <p className="text-sm text-[#9c8f7e]">
            No hay turnos con este filtro para la jornada de hoy.
          </p>
          {filter !== "all" && (
            <button
              onClick={() => setFilter("all")}
              className="mt-3 text-xs text-[#f3be65] underline hover:text-[#ffb77b] cursor-pointer"
            >
              Ver todos los turnos del día
            </button>
          )}
        </div>
      ) : filter === "all" && sortMode === "smart" ? (
        <div className="p-3.5 sm:p-0 space-y-3 sm:space-y-0 sm:divide-y sm:divide-[#4f4537]/20">
          {/* Active Queue (En Silla, Demorados, En Espera / Por Atender) */}
          {activeAppointments.length === 0 ? (
            <div className="py-5 px-4 text-center bg-[#22c55e]/5 border-b border-[#4f4537]/20">
              <div className="flex items-center justify-center gap-2 text-xs text-[#22c55e] font-medium">
                <span className="material-symbols-outlined text-[18px]">task_alt</span>
                <span>Toda la cola activa de hoy ha sido atendida. Turnos finalizados abajo.</span>
              </div>
            </div>
          ) : (
            activeAppointments.map((apt, index) =>
              renderAppointmentCard(apt, index, activeAppointments.length)
            )
          )}

          {/* Finished Appointments (Atendidos & Cancelados) with Divider & Collapsible */}
          {finishedAppointments.length > 0 && (
            <div>
              <div className="py-2.5 px-4 sm:px-5 bg-[#171719]/90 border-t border-b border-[#4f4537]/25 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-[#22c55e]">
                    check_circle
                  </span>
                  <span className="font-semibold uppercase tracking-wider text-[11px] text-[#d3c4b2]">
                    Turnos Finalizados Hoy ({finishedAppointments.length})
                  </span>
                  {finishedRevenue > 0 && (
                    <span className="text-[11px] text-[#9c8f7e] font-mono hidden sm:inline">
                      • {formatPrice(finishedRevenue)} cobrados
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowFinished(!showFinished)}
                  className="flex items-center gap-1 text-[11px] text-[#f3be65] hover:text-[#ffb77b] transition-colors cursor-pointer"
                  title={showFinished ? "Ocultar turnos finalizados" : "Mostrar turnos finalizados"}
                >
                  <span>{showFinished ? "Ocultar" : "Mostrar"}</span>
                  <span className="material-symbols-outlined text-[16px]">
                    {showFinished ? "expand_less" : "expand_more"}
                  </span>
                </button>
              </div>

              {showFinished && (
                <div className="space-y-3 sm:space-y-0 sm:divide-y sm:divide-[#4f4537]/20">
                  {finishedAppointments.map((apt, index) =>
                    renderAppointmentCard(apt, index, finishedAppointments.length)
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-3.5 sm:p-0 space-y-3 sm:space-y-0 sm:divide-y sm:divide-[#4f4537]/20">
          {sortedAppointments.map((apt, index) =>
            renderAppointmentCard(apt, index, sortedAppointments.length)
          )}
        </div>
      )}

      {/* QUICK EDIT MODAL (Nocturne Atelier In-Place Editor) */}
      {editingAppointment && isMounted && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in touch-none overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setEditingAppointment(null);
            }
          }}
        >
          <div
            className="bg-[#1b1b1d] border border-[#4f4537]/45 rounded-2xl w-full max-w-lg p-5 sm:p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto touch-pan-y overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#4f4537]/25 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#201f21] border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65]">
                  <span className="material-symbols-outlined text-[18px]">edit_calendar</span>
                </div>
                <div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#e5e1e4]">
                    Editar Cita en Salón
                  </h3>
                  <p className="text-[11px] text-[#9c8f7e]">
                    Turno asignado a las {editingAppointment.time} hrs
                  </p>
                </div>
              </div>

              <button
                onClick={() => setEditingAppointment(null)}
                className="w-8 h-8 rounded-lg text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Row 1: Client Name and Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Nombre del Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                    placeholder="Ej. Rodrigo Morales"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                    placeholder="+56 9 8452 1190"
                  />
                </div>
              </div>

              {/* Row 2: Service and Barber */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Servicio *
                  </label>
                  <select
                    value={editServiceId}
                    onChange={(e) => handleServiceSelectChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="">Selecciona servicio...</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({formatPrice(s.price)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Barbero Asignado *
                  </label>
                  <select
                    value={editBarberId}
                    onChange={(e) => setEditBarberId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="">Selecciona barbero...</option>
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Time, Price, Status, Origin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Hora del Turno
                  </label>
                  <select
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t} hrs
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Precio (Bs.)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Estado de la Cita
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Appointment["status"])}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="confirmed">Confirmada / En Espera</option>
                    <option value="in_progress">✂️ En Atención (En Silla)</option>
                    <option value="completed">✓ Atendida / Cobrada</option>
                    <option value="cancelled">✕ Cancelada</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                    Canal / Origen
                  </label>
                  <select
                    value={editOrigin}
                    onChange={(e) => setEditOrigin(e.target.value as AppointmentOrigin)}
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                  >
                    <option value="web">🌐 Cita Web</option>
                    <option value="walkin">⚡ Presencial</option>
                    <option value="phone">📞 Llamada</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Notes */}
              <div>
                <label className="block text-xs font-medium text-[#d3c4b2] mb-1">
                  Notas / Observaciones
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Detalles del cliente, degradado especial, preferencias..."
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#4f4537]/35 text-xs sm:text-sm text-[#e5e1e4] placeholder-[#9c8f7e] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#4f4537]/25">
                <button
                  type="button"
                  onClick={() => setEditingAppointment(null)}
                  disabled={isSavingEdit}
                  className="px-4 py-2 rounded-xl border border-[#4f4537]/35 text-xs font-medium text-[#d3c4b2] hover:bg-[#201f21] transition-colors"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 rounded-xl bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md shadow-[#d4a24c]/20 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  <span>{isSavingEdit ? "Guardando..." : "Guardar Cambios"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
