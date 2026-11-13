"use client";

import React, { useState, useEffect } from "react";
import { Barber } from "@/types/models";
import { BarberWorkStatus, BarberShiftType } from "@/types/barberTeam";
import { toast } from "sonner";

interface BarberModalProps {
  isOpen: boolean;
  onClose: () => void;
  barberToEdit?: Barber | null;
  onSaveSuccess: (barber: Barber, isEdit: boolean) => void;
  onDeactivateSuccess?: (barberId: string) => void;
}

const AVATAR_PRESETS = [
  {
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    label: "Master Barber",
  },
  {
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    label: "Beard Specialist",
  },
  {
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    label: "Senior Stylist",
  },
  {
    url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
    label: "Junior Barber",
  },
  {
    url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
    label: "Director Técnico",
  },
  {
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    label: "Colorist",
  },
];

const CHAIR_PRESETS = [
  "SILLA 01 • MASTER",
  "SILLA 02 • SENIOR",
  "SILLA 03 • SPECIALIST",
  "SILLA 04 • JUNIOR",
  "SILLA 05 • COLOR",
  "SILLA VIP • DIRECTOR",
  "SILLA FLOTANTE (ROTATIVA)",
];

const SUGGESTED_SPECIALTIES = [
  "Fade de Precisión",
  "Estilismo Clásico",
  "Navaja Tradicional",
  "Ritual de Toallas Calientes",
  "Diseño de Barbas",
  "Cortes Contemporáneos",
  "Colorimetría & Matices",
  "Ritual Spa & Ozono",
  "Tijera y Peinados Urbanos",
  "Tratamientos Capilares",
];

export const BarberModal: React.FC<BarberModalProps> = ({
  isOpen,
  onClose,
  barberToEdit,
  onSaveSuccess,
  onDeactivateSuccess,
}) => {
  const isEditing = Boolean(barberToEdit);

  const [name, setName] = useState("");
  const [role, setRole] = useState("Barbero Especialista");
  const [phone, setPhone] = useState("+591 ");
  const [email, setEmail] = useState("");
  const [chairName, setChairName] = useState(CHAIR_PRESETS[0]);
  const [shiftType, setShiftType] = useState<BarberShiftType>("full");
  const [shiftHours, setShiftHours] = useState("09:00 - 20:00");
  const [experienceYears, setExperienceYears] = useState(3);
  const [commissionRate, setCommissionRate] = useState(50);
  const [productCommissionRate, setProductCommissionRate] = useState(15);
  const [status, setStatus] = useState<BarberWorkStatus>("available");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0].url);
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([
    "Fade de Precisión",
    "Estilismo Clásico",
  ]);
  const [customSpecInput, setCustomSpecInput] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  // Populate form if editing
  useEffect(() => {
    if (barberToEdit) {
      setName(barberToEdit.name || "");
      setRole(barberToEdit.role || "Barbero Especialista");
      setPhone(barberToEdit.phone || "+591 ");
      setEmail(barberToEdit.email || "");
      setChairName(barberToEdit.chairName || barberToEdit.chairId || CHAIR_PRESETS[0]);
      setShiftType(barberToEdit.shiftType || "full");
      setShiftHours(barberToEdit.shiftHours || "09:00 - 20:00");
      setExperienceYears(barberToEdit.experienceYears || 3);
      setCommissionRate(barberToEdit.commissionRate ?? 50);
      setProductCommissionRate(barberToEdit.productCommissionRate ?? 15);
      setStatus(barberToEdit.status || "available");
      setBio(barberToEdit.bio || "");
      setAvatar(barberToEdit.avatar || AVATAR_PRESETS[0].url);
      setSelectedSpecs(
        Array.isArray(barberToEdit.specialties) && barberToEdit.specialties.length > 0
          ? barberToEdit.specialties
          : ["Fade de Precisión"]
      );
    } else {
      setName("");
      setRole("Barbero Especialista");
      setPhone("+591 ");
      setEmail("");
      setChairName(CHAIR_PRESETS[0]);
      setShiftType("full");
      setShiftHours("09:00 - 20:00");
      setExperienceYears(3);
      setCommissionRate(50);
      setProductCommissionRate(15);
      setStatus("available");
      setBio("");
      setAvatar(AVATAR_PRESETS[0].url);
      setSelectedSpecs(["Fade de Precisión", "Estilismo Clásico"]);
    }
  }, [barberToEdit, isOpen]);

  if (!isOpen) return null;

  const toggleSpecialty = (spec: string) => {
    if (selectedSpecs.includes(spec)) {
      setSelectedSpecs(selectedSpecs.filter((s) => s !== spec));
    } else {
      setSelectedSpecs([...selectedSpecs, spec]);
    }
  };

  const handleAddCustomSpec = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && customSpecInput.trim()) {
      e.preventDefault();
      const val = customSpecInput.trim();
      if (!selectedSpecs.includes(val)) {
        setSelectedSpecs([...selectedSpecs, val]);
      }
      setCustomSpecInput("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("El nombre completo es obligatorio");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        name: name.trim(),
        role: role.trim(),
        phone: phone.trim(),
        email: email.trim(),
        chairId: chairName,
        chairName: chairName,
        shiftType,
        shiftHours,
        experienceYears: Number(experienceYears) || 2,
        commissionRate: Number(commissionRate) || 50,
        productCommissionRate: Number(productCommissionRate) || 15,
        status,
        bio: bio.trim(),
        avatar,
        specialties: selectedSpecs,
      };

      if (isEditing && barberToEdit) {
        // PATCH update
        const res = await fetch("/api/barbers", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: barberToEdit.id, ...payload }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || "Error al actualizar");

        const updated: Barber = {
          ...barberToEdit,
          ...payload,
        };

        toast.success(`Barbero ${name} actualizado con éxito`);
        onSaveSuccess(updated, true);
        onClose();
      } else {
        // POST create
        const res = await fetch("/api/barbers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!data.success || !data.barber) throw new Error(data.error || "Error al crear");

        toast.success(`Barbero ${name} registrado con éxito`);
        onSaveSuccess(data.barber, false);
        onClose();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error al guardar barbero";
      console.error("Error saving barber:", err);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!barberToEdit) return;
    const confirmed = window.confirm(
      `¿Confirmas que deseas dar de baja o pausar la actividad de ${barberToEdit.name}? Su historial contable y de citas se preservará.`
    );
    if (!confirmed) return;

    try {
      setIsDeactivating(true);
      const res = await fetch(`/api/barbers?id=${barberToEdit.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Error al dar de baja");

      toast.success(`${barberToEdit.name} ha sido dado de baja del equipo`);
      onDeactivateSuccess?.(barberToEdit.id);
      onClose();
    } catch (err) {
      console.error("Error deactivating barber:", err);
      toast.error("Error al dar de baja al barbero");
    } finally {
      setIsDeactivating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative bg-[#1b1b1d] border border-[#4f4537]/50 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#4f4537]/20 flex items-center justify-between shrink-0 bg-[#201f21]/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#d4a24c]/15 text-[#f3be65] flex items-center justify-center border border-[#d4a24c]/30">
              <span className="material-symbols-outlined text-[19px]">
                {isEditing ? "edit_note" : "person_add"}
              </span>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#e5e1e4]">
                {isEditing ? `Editar Barbero: ${barberToEdit?.name}` : "Registrar Nuevo Miembro"}
              </h3>
              <p className="text-[11px] text-[#9c8f7e]">
                {isEditing
                  ? "Modifica las condiciones, silla, contacto y comisiones pactadas"
                  : "Supervisado por el Jefe • Crea ficha técnica, silla y comisiones"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9c8f7e] hover:text-[#e5e1e4] hover:bg-[#201f21] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Section: Avatar Selection */}
          <div>
            <label className="text-xs text-[#d3c4b2] font-semibold block mb-2 uppercase tracking-wider">
              Foto de Perfil & Avatar
            </label>
            <div className="flex items-center gap-4">
              <img
                src={avatar}
                alt="Avatar preview"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-[#f3be65] shadow-lg shrink-0"
              />
              <div className="flex-1">
                <span className="text-[11px] text-[#9c8f7e] block mb-1.5">
                  Selecciona un preset estilizado o pega una URL directa:
                </span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {AVATAR_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAvatar(p.url)}
                      className={`relative shrink-0 w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${
                        avatar === p.url
                          ? "border-[#f3be65] scale-105 ring-2 ring-[#f3be65]/40"
                          : "border-[#4f4537]/40 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section: Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Nombre Completo *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Nicolás Barraza"
                className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Rol / Cargo *</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Ej: Master Barber, Beard Specialist"
                className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">
                Teléfono Móvil (WhatsApp) *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+591 7123 4567"
                className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="barbero@galanor.com"
                className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
              />
            </div>
          </div>

          {/* Section: Chair, Shift & Initial Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Silla Asignada</label>
              <div className="relative">
                <select
                  value={chairName}
                  onChange={(e) => setChairName(e.target.value)}
                  className="w-full h-10 appearance-none pl-3 pr-7 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
                >
                  {CHAIR_PRESETS.map((chair) => (
                    <option key={chair} value={chair}>
                      {chair}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[17px]">
                  expand_more
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Franja de Turno</label>
              <div className="relative">
                <select
                  value={shiftType}
                  onChange={(e) => {
                    const st = e.target.value as BarberShiftType;
                    setShiftType(st);
                    if (st === "morning") setShiftHours("09:00 - 14:30");
                    else if (st === "afternoon") setShiftHours("14:30 - 20:30");
                    else if (st === "full") setShiftHours("09:00 - 20:00");
                    else setShiftHours("Rotativo");
                  }}
                  className="w-full h-10 appearance-none pl-3 pr-7 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
                >
                  <option value="morning">🌅 Mañana (09:00-14:30)</option>
                  <option value="afternoon">🌇 Tarde (14:30-20:30)</option>
                  <option value="full">⚡ Completa (09:00-20:00)</option>
                  <option value="flexible">🔄 Rotativo / Relevo</option>
                </select>
                <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[17px]">
                  expand_more
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">Estado Operativo</label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BarberWorkStatus)}
                  className="w-full h-10 appearance-none pl-3 pr-7 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] cursor-pointer"
                >
                  <option value="available">🟢 Disponible en Turno</option>
                  <option value="busy">🟡 En Servicio</option>
                  <option value="away">⏸️ En Pausa</option>
                  <option value="off_duty">⚪ Fuera de Turno</option>
                </select>
                <span className="material-symbols-outlined text-[#9c8f7e] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[17px]">
                  expand_more
                </span>
              </div>
            </div>
          </div>

          {/* Shared Chair Shift Notice */}
          {(shiftType === "morning" || shiftType === "afternoon") && (
            <div className="p-3 rounded-xl bg-[#201f21] border border-[#d4a24c]/30 flex items-center gap-2.5 text-xs text-[#f3be65]">
              <span className="material-symbols-outlined text-[18px]">sync_alt</span>
              <span>
                <strong>Puesto Compartido por Turnos:</strong> La silla física se rota entre el barbero del Turno Mañana (09:00 - 14:30) y el del Turno Tarde (14:30 - 20:30) sin colisión de horarios en la agenda.
              </span>
            </div>
          )}

          {/* Section: Economic Pact (Commissions - Jefe Only) */}
          <div className="p-4 rounded-xl bg-[#201f21] border border-[#4f4537]/30 space-y-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#f3be65] text-[18px]">
                payments
              </span>
              <span className="text-xs uppercase tracking-wider text-[#f3be65] font-semibold">
                Condiciones Económicas (Pacto de Comisiones)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-[#d3c4b2]">Comisión Servicios (%)</span>
                  <span className="font-semibold text-[#f3be65]">{commissionRate}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full accent-[#f3be65] cursor-pointer"
                />
                <span className="text-[10px] text-[#9c8f7e] block mt-0.5">
                  Porcentaje retenido por el barbero por cada corte o tratamiento.
                </span>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-[#d3c4b2]">Comisión Productos (%)</span>
                  <span className="font-semibold text-[#f3be65]">
                    {productCommissionRate}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="5"
                  value={productCommissionRate}
                  onChange={(e) => setProductCommissionRate(Number(e.target.value))}
                  className="w-full accent-[#f3be65] cursor-pointer"
                />
                <span className="text-[10px] text-[#9c8f7e] block mt-0.5">
                  Incentivo por venta de pomadas, aceites y lociones.
                </span>
              </div>
            </div>
          </div>

          {/* Section: Specialties Tags */}
          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1.5 font-semibold uppercase tracking-wider">
              Especialidades & Técnicas
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {SUGGESTED_SPECIALTIES.map((spec) => {
                const isSelected = selectedSpecs.includes(spec);
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => toggleSpecialty(spec)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                      isSelected
                        ? "bg-[#d4a24c]/20 border-[#f3be65] text-[#f3be65]"
                        : "bg-[#131315] border-[#4f4537]/30 text-[#9c8f7e] hover:border-[#4f4537]/60"
                    }`}
                  >
                    {isSelected ? `✓ ${spec}` : `+ ${spec}`}
                  </button>
                );
              })}
            </div>

            {/* Custom specialty input */}
            <input
              type="text"
              value={customSpecInput}
              onChange={(e) => setCustomSpecInput(e.target.value)}
              onKeyDown={handleAddCustomSpec}
              placeholder="Escribe otra técnica y presiona Enter para agregar..."
              className="w-full h-9 px-3 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] placeholder:text-[#9c8f7e] focus:outline-none focus:border-[#f3be65]"
            />
          </div>

          {/* Section: Bio / Notes */}
          <div>
            <label className="text-xs text-[#d3c4b2] block mb-1">
              Perfil Profesional / Breve Reseña
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Describe la trayectoria, técnica distintiva o filosofía de atención del barbero..."
              className="w-full p-3 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] placeholder:text-[#9c8f7e] focus:outline-none focus:border-[#f3be65]"
            />
          </div>

          {/* Deactivate Option (Only in Edit Mode) */}
          {isEditing && (
            <div className="pt-2 border-t border-[#4f4537]/20 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#ffb4ab] font-semibold block">
                  Baja del Barbero
                </span>
                <span className="text-[11px] text-[#9c8f7e]">
                  Desactiva al barbero del sistema sin borrar sus registros pasados.
                </span>
              </div>
              <button
                type="button"
                disabled={isDeactivating}
                onClick={handleDeactivate}
                className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold transition-all disabled:opacity-50"
              >
                {isDeactivating ? "Procesando..." : "Dar de Baja"}
              </button>
            </div>
          )}

          {/* Modal Action Buttons */}
          <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs text-[#d3c4b2] hover:text-[#e5e1e4] border border-[#4f4537]/30 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs sm:text-sm font-semibold shadow-md shadow-[#d4a24c]/20 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isSubmitting
                ? "Guardando..."
                : isEditing
                ? "Guardar Cambios"
                : "Registrar Barbero"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

