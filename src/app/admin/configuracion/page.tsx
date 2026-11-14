"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BusinessHour, Barber, Service } from "@/types/models";
import {
  ConfiguracionTab,
  SalonSettingsForm,
} from "@/components/admin/configuracion/configuracionTypes";
import { ConfiguracionHeader } from "@/components/admin/configuracion/ConfiguracionHeader";
import { ConfiguracionHorariosSection } from "@/components/admin/configuracion/ConfiguracionHorariosSection";
import { ConfiguracionUbicacionSection } from "@/components/admin/configuracion/ConfiguracionUbicacionSection";
import { ConfiguracionSalonSection } from "@/components/admin/configuracion/ConfiguracionSalonSection";
import { formatPrice } from "@/lib/utils";
import { useStaffAuth } from "@/contexts/StaffAuthContext";
import { toast } from "sonner";

export default function AdminConfiguracionPage() {
  const { currentRole } = useStaffAuth();

  const [activeTab, setActiveTab] = useState<ConfiguracionTab>("horarios");
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState<SalonSettingsForm>({
    name: "Galanor Barber Studio",
    phone: "+591 72125280",
    address: "Av. San Martín, Equipetrol",
    city: "Santa Cruz, Bolivia",
    chairsCount: 5,
    onlineBookingEnabled: true,
    minAdvanceBookingHours: 1,
    cancellationNoticeHours: 2,
  });

  // Load settings from API
  const loadSettings = useCallback(async () => {
    try {
      const [settingsRes, barbsRes, servsRes] = await Promise.all([
        fetch("/api/settings").then((r) => r.json()),
        fetch("/api/barbers").then((r) => r.json()),
        fetch("/api/services").then((r) => r.json()),
      ]);

      if (settingsRes?.tenant) {
        setForm((prev) => ({
          ...prev,
          name: settingsRes.tenant.name || prev.name,
          address: settingsRes.tenant.address || prev.address,
          phone: settingsRes.tenant.phone || prev.phone,
          city: settingsRes.tenant.city || prev.city,
          chairsCount: settingsRes.tenant.chairsCount || prev.chairsCount,
        }));
      }

      if (Array.isArray(settingsRes?.hours)) {
        setHours(settingsRes.hours);
      }
      if (Array.isArray(barbsRes)) setBarbers(barbsRes);
      if (Array.isArray(servsRes)) setServices(servsRes);
    } catch (err) {
      console.error("Error loading settings:", err);
      toast.error("Error al cargar la configuración");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleFormFieldChange = (
    field: keyof SalonSettingsForm,
    value: string | number | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleHourChange = (
    id: string,
    field: keyof BusinessHour,
    val: string | boolean
  ) => {
    setHours((prev) =>
      prev.map((h) => (h.id === id ? { ...h, [field]: val } : h))
    );
  };

  // Copy Monday hours to all working days (Tuesday to Friday)
  const handleReplicateWeekdays = () => {
    const monday = hours.find((h) => h.dayOfWeek === 1 || h.dayName.toLowerCase().includes("lunes"));
    if (!monday) return;

    setHours((prev) =>
      prev.map((h) => {
        // Days 2 to 5 (Tuesday to Friday)
        if (h.dayOfWeek >= 2 && h.dayOfWeek <= 5) {
          return {
            ...h,
            openTime: monday.openTime,
            closeTime: monday.closeTime,
            isClosed: monday.isClosed,
          };
        }
        return h;
      })
    );
  };

  // Save all settings to Neon DB
  const handleSaveAll = async () => {
    if (currentRole === "barbero") {
      toast.error("Permiso denegado: Solo el Administrador o Jefe puede modificar los parámetros del salón");
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          address: form.address,
          phone: form.phone,
          city: form.city,
          chairsCount: form.chairsCount,
          hours,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Configuración actualizada correctamente", {
          description: "Los cambios se aplicaron en la Agenda y el Portal de Reservas",
        });
      } else {
        toast.error("No se pudo guardar la configuración");
      }
    } catch (err) {
      console.error("Failed to save settings:", err);
      toast.error("Error de conexión al guardar ajustes");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header, RBAC Selector, Tabs & Save CTA */}
      <ConfiguracionHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        salonName={form.name}
        barbers={barbers}
        onSaveAll={handleSaveAll}
        isSaving={isSaving}
      />

      {isLoading ? (
        <div className="p-16 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 flex flex-col items-center justify-center space-y-3">
          <span className="material-symbols-outlined text-4xl text-[#f3be65] animate-spin">
            progress_activity
          </span>
          <p className="text-xs text-[#9c8f7e]">Cargando parámetros del estudio...</p>
        </div>
      ) : (
        <div className="transition-all duration-300">
          {/* Tab 1: Horarios Semanales */}
          {activeTab === "horarios" && (
            <ConfiguracionHorariosSection
              hours={hours}
              onHourChange={handleHourChange}
              onReplicateWeekdays={handleReplicateWeekdays}
            />
          )}

          {/* Tab 2: Sede & Ubicación */}
          {activeTab === "sede" && (
            <ConfiguracionUbicacionSection
              form={form}
              onFormChange={handleFormFieldChange}
            />
          )}

          {/* Tab 3: Salón & Sillones */}
          {activeTab === "salon" && (
            <ConfiguracionSalonSection
              form={form}
              onFormChange={handleFormFieldChange}
            />
          )}

          {/* Tab 4: Servicios & Precios */}
          {activeTab === "servicios" && (
            <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 space-y-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#4f4537]/20 gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">content_cut</span>
                    Tarifario Oficial
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4] mt-0.5">
                    Catálogo de Servicios & Precios
                  </h3>
                </div>
                <span className="text-xs text-[#9c8f7e]">{services.length} servicios activos</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex flex-col justify-between gap-3 hover:border-[#f3be65]/40 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-[#e5e1e4]">{s.name}</h4>
                        <span className="font-mono text-sm font-bold text-[#f3be65]">
                          {formatPrice(s.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[#9c8f7e] mt-1 line-clamp-2">
                        {s.description || "Servicio especializado de autor con visagismo capilar."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#d3c4b2] pt-2 border-t border-[#4f4537]/15 font-mono">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-[#f3be65]">
                          schedule
                        </span>
                        {s.durationMinutes} min
                      </span>
                      <span className="capitalize px-2 py-0.5 rounded-full bg-[#131315] text-[#9c8f7e] border border-[#4f4537]/30">
                        {s.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Bottom Sticky Action Bar */}
      <div className="sticky bottom-4 z-20 p-3 sm:p-4 rounded-2xl bg-[#1b1b1d]/95 backdrop-blur-xl border border-[#4f4537]/40 shadow-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#d3c4b2]">
          <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
          <span className="hidden sm:inline">Sincronización atómica con Neon Postgres</span>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#f3be65] hover:brightness-110 active:scale-95 text-[#432c00] text-xs sm:text-sm font-bold shadow-lg shadow-[#d4a24c]/20 transition-all cursor-pointer disabled:opacity-60 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">
            {isSaving ? "sync" : "save"}
          </span>
          <span>{isSaving ? "Guardando..." : "Guardar Toda la Configuración"}</span>
        </button>
      </div>
    </div>
  );
}
