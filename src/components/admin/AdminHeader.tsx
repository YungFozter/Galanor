"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";

interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  adminName?: string;
  salonName?: string;
}

interface NotificationItem {
  id: string;
  type: "booking" | "payment" | "loyalty" | "alert";
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  amount?: string;
}

export function AdminHeader({
  onToggleSidebar,
  adminName = "Carlos M.",
  salonName = "Galanor Studio",
}: AdminHeaderProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "notif-1",
      type: "booking",
      title: "Nueva Reserva Online",
      description: "Lucas Valenzuela agendó 'Corte & Barba' para hoy a las 16:30 con Matías G.",
      time: "Hace 4 min",
      isRead: false,
    },
    {
      id: "notif-2",
      type: "payment",
      title: "Cobro Confirmado por QR",
      description: "Pago recibido por QR Simple Bolivia. Sillón #02 liberado.",
      time: "Hace 22 min",
      isRead: false,
      amount: "Bs. 90,00",
    },
    {
      id: "notif-3",
      type: "loyalty",
      title: "Hito de Fidelidad VIP",
      description: "Mateo Gutiérrez completó su visita #10. Aplica beneficio de fidelidad.",
      time: "Hace 1 h",
      isRead: false,
    },
    {
      id: "notif-4",
      type: "alert",
      title: "Sillones al 100% de Capacidad",
      description: "Demanda pico detectada entre 17:00 y 19:30. Sin turnos disponibles.",
      time: "Hace 2 h",
      isRead: true,
    },
  ]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const getNotificationIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "booking":
        return { icon: "event_available", color: "text-[#f3be65]", bg: "bg-[#f3be65]/10 border-[#f3be65]/30" };
      case "payment":
        return { icon: "qr_code_scanner", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" };
      case "loyalty":
        return { icon: "stars", color: "text-[#d4af37]", bg: "bg-[#d4af37]/15 border-[#d4af37]/35" };
      case "alert":
        return { icon: "trending_up", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" };
    }
  };

  return (
    <header className="fixed top-0 left-0 md:left-[240px] right-0 h-16 bg-[#131315]/85 backdrop-blur-xl border-b border-[#4f4537]/30 z-40 flex items-center justify-between px-4 sm:px-8">
      {/* Bottom Luminous Gold Hairline Accent */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f3be65]/70 to-transparent" />

      {/* Left: Mobile trigger & Greeting */}
      <div className="flex items-center gap-3 sm:gap-6">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg bg-[#1b1b1d] border border-[#4f4537]/30 text-[#d3c4b2] hover:text-[#e5e1e4] md:hidden cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>

        <div>
          <div className="text-sm sm:text-base font-semibold text-[#e5e1e4] flex items-center gap-1.5">
            <span>Hola, {adminName}</span>
            <span className="text-sm">👋</span>
          </div>
          <p className="text-[11px] text-[#9c8f7e] hidden sm:block">
            {salonName} • Turno Activo
          </p>
        </div>
      </div>

      {/* Right: Actions & User pill */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Quick New Booking button */}
        <Link
          href="/admin/agenda?nueva=1"
          className="hidden sm:flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#d4a24c] hover:bg-[#f3be65] text-[#432c00] text-xs font-semibold shadow-md shadow-[#d4a24c]/20 transition-all cursor-pointer active:scale-95"
        >
          <span className="material-symbols-outlined text-[17px]">add</span>
          <span>Nueva Cita</span>
        </Link>

        {/* Notifications Popover */}
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notificaciones"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              notificationsOpen
                ? "bg-[#201f21] border-[#f3be65] text-[#f3be65]"
                : "bg-[#1b1b1d] border-[#4f4537]/30 text-[#d3c4b2] hover:text-[#e5e1e4] hover:bg-[#201f21]"
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
          </button>
          
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#f3be65] to-[#d4a24c] text-[#0e0e10] font-bold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(243,190,101,0.7)] pointer-events-none">
              {unreadCount}
            </span>
          )}

          {/* Notifications Dropdown Card */}
          {notificationsOpen && (
            <div className="animate-modal-pop absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-[#14151a]/98 border border-[#d4a24c]/35 shadow-[0_20px_50px_rgba(0,0,0,0.95)] backdrop-blur-2xl z-50 overflow-hidden">
              {/* Top Gold Hairline */}
              <div className="pointer-events-none absolute top-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#f3be65]/70 to-transparent" />

              {/* Popover Header */}
              <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-white">
                    Notificaciones
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#f3be65]/20 text-[#f3be65] text-[10px] font-semibold border border-[#f3be65]/30">
                      {unreadCount} nuevas
                    </span>
                  )}
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] text-[#f3be65] hover:underline font-medium cursor-pointer"
                  >
                    Marcar leídas
                  </button>
                )}
              </div>

              {/* Notifications List */}
              <div className="max-h-[380px] overflow-y-auto divide-y divide-white/[0.04]">
                {notifications.map((n) => {
                  const iconConfig = getNotificationIcon(n.type);
                  return (
                    <div
                      key={n.id}
                      className={`p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors flex items-start gap-3 relative ${
                        !n.isRead ? "bg-[#f3be65]/[0.03]" : ""
                      }`}
                    >
                      {/* Unread dot */}
                      {!n.isRead && (
                        <span className="absolute top-4 right-3 w-1.5 h-1.5 rounded-full bg-[#f3be65] shadow-[0_0_6px_#f3be65]" />
                      )}

                      {/* Icon */}
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${iconConfig.bg} ${iconConfig.color}`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {iconConfig.icon}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 pr-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-semibold text-white leading-tight">
                            {n.title}
                          </h4>
                          {n.amount && (
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              {n.amount}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                          {n.description}
                        </p>
                        <span className="text-[10px] text-neutral-500 font-mono mt-1.5 block">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Popover Footer */}
              <div className="p-3 bg-[#0e0e10]/80 border-t border-white/[0.06] text-center">
                <Link
                  href="/admin/agenda"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs font-medium text-[#f3be65] hover:underline inline-flex items-center gap-1"
                >
                  <span>Ver todas las reservas del día</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-[1px] bg-[#4f4537]/30 hidden sm:block"></div>

        {/* User Profile */}
        <div className="flex items-center gap-2 sm:pl-1">
          <div className="w-8 h-8 rounded-full bg-[#f3be65] flex items-center justify-center text-[#432c00] font-bold text-xs shadow-md shadow-[#f3be65]/20">
            <span className="material-symbols-outlined text-[18px]">person</span>
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-[#e5e1e4] leading-tight">
              {adminName}
            </span>
            <span className="text-[10px] text-[#f3be65] flex items-center gap-1 leading-tight font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f3be65]"></span>
              Owner
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}


