"use client";

import React, { useState, useEffect } from "react";
import { Client } from "@/types/models";
import { toast } from "sonner";

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientToEdit?: Client | null;
  onSaveSuccess: (client: Client, isEdit: boolean) => void;
  barbersList: { id: string; name: string }[];
}

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
];

const BEVERAGE_PRESETS = [
  "Whisky Single Malt",
  "Café Espresso Doble",
  "Café Americano sin azúcar",
  "Whisky Bourbon",
  "Agua Mineral con Gas",
  "Cerveza Artesanal",
  "Té Verde Japonés",
];

export const ClientModal: React.FC<ClientModalProps> = ({
  isOpen,
  onClose,
  clientToEdit,
  onSaveSuccess,
  barbersList,
}) => {
  const isEditing = Boolean(clientToEdit);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+591 ");
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<"Bronce" | "Plata" | "Oro">("Bronce");
  const [points, setPoints] = useState(0);
  const [loyaltyStamps, setLoyaltyStamps] = useState(1);
  const [preferredBarberId, setPreferredBarberId] = useState("");
  const [hairType, setHairType] = useState("Ondulado / Densidad Media");
  const [preferredStyle, setPreferredStyle] = useState("Mid Skin Fade & Barba");
  const [bladePreference, setBladePreference] = useState("Navaja Tradicional");
  const [beveragePreference, setBeveragePreference] = useState(BEVERAGE_PRESETS[0]);
  const [notes, setNotes] = useState("");
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (clientToEdit) {
      setName(clientToEdit.name || "");
      setPhone(clientToEdit.phone || "+591 ");
      setEmail(clientToEdit.email || "");
      setTier(clientToEdit.tier || "Bronce");
      setPoints(clientToEdit.points || 0);
      setLoyaltyStamps(clientToEdit.loyaltyStamps || 1);
      setPreferredBarberId(clientToEdit.preferredBarberId || "");
      setHairType(clientToEdit.hairType || "Ondulado / Densidad Media");
      setPreferredStyle(clientToEdit.preferredStyle || "Mid Skin Fade & Barba");
      setBladePreference(clientToEdit.bladePreference || "Navaja Tradicional");
      setBeveragePreference(clientToEdit.beveragePreference || BEVERAGE_PRESETS[0]);
      setNotes(clientToEdit.notes || "");
      setAvatar(clientToEdit.avatar || AVATAR_PRESETS[0]);
    } else {
      setName("");
      setPhone("+591 ");
      setEmail("");
      setTier("Bronce");
      setPoints(0);
      setLoyaltyStamps(1);
      setPreferredBarberId(barbersList[0]?.id || "");
      setHairType("Ondulado / Densidad Media");
      setPreferredStyle("Mid Skin Fade & Barba");
      setBladePreference("Navaja Tradicional");
      setBeveragePreference(BEVERAGE_PRESETS[0]);
      setNotes("");
      setAvatar(AVATAR_PRESETS[0]);
    }
  }, [clientToEdit, isOpen, barbersList]);

  // Lock body scroll
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("El nombre completo es obligatorio");
      return;
    }
    if (!phone.trim() || phone.trim() === "+591") {
      toast.error("El teléfono / WhatsApp es obligatorio");
      return;
    }

    try {
      setIsSubmitting(true);
      const selectedBarber = barbersList.find((b) => b.id === preferredBarberId);

      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        tier,
        points: Number(points) || 0,
        loyaltyStamps: Number(loyaltyStamps) || 1,
        preferredBarberId,
        preferredBarberName: selectedBarber?.name || "Sin barbero asignado",
        hairType: hairType.trim(),
        preferredStyle: preferredStyle.trim(),
        bladePreference: bladePreference.trim(),
        beveragePreference: beveragePreference.trim(),
        notes: notes.trim(),
        avatar,
      };

      if (isEditing && clientToEdit) {
        // PATCH
        const res = await fetch("/api/clients", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: clientToEdit.id, ...payload }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || "Error al actualizar");

        const updated: Client = {
          ...clientToEdit,
          ...payload,
        };
        toast.success(`Cliente ${name} actualizado con éxito`);
        onSaveSuccess(updated, true);
        onClose();
      } else {
        // POST
        const res = await fetch("/api/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!data.success || !data.client) throw new Error(data.error || "Error al registrar");

        toast.success(`Cliente ${name} registrado en el Club VIP`);
        onSaveSuccess(data.client, false);
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al guardar cliente";
      console.error("Error saving client:", err);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm animate-in fade-in duration-150"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl bg-[#1b1b1d] border border-[#4f4537]/40 rounded-3xl shadow-2xl overflow-hidden my-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 bg-[#201f21] border-b border-[#4f4537]/30">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#f3be65] text-[22px]">
                {isEditing ? "edit_note" : "person_add"}
              </span>
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#e5e1e4]">
                  {isEditing ? `Editar Cliente • ${clientToEdit?.name}` : "Registrar Nuevo Cliente VIP"}
                </h3>
                <span className="text-[11px] text-[#9c8f7e]">
                  Ficha de membresía, hospitalidad y especificaciones de visagismo
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#131315] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#e5e1e4] flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Avatar Selector */}
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#9c8f7e] font-semibold block mb-2">
                Fotografía o Avatar de Estudio
              </label>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                {AVATAR_PRESETS.map((pUrl, i) => (
                  <img
                    key={i}
                    src={pUrl}
                    alt={`Avatar ${i + 1}`}
                    onClick={() => setAvatar(pUrl)}
                    className={`w-12 h-12 rounded-xl object-cover cursor-pointer border-2 transition-all shrink-0 ${
                      avatar === pUrl
                        ? "border-[#f3be65] scale-105 shadow-md shadow-[#f3be65]/20 ring-2 ring-[#f3be65]/40"
                        : "border-[#4f4537]/40 opacity-70 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Personal Details (2 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Marcelo Quiroga"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+591 7000 0000"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] font-mono focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cliente@ejemplo.com"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Barbero Preferido</label>
                <select
                  value={preferredBarberId}
                  onChange={(e) => setPreferredBarberId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                >
                  <option value="">Sin barbero preferido</option>
                  {barbersList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Loyalty & Tier (3 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-3.5 rounded-2xl bg-[#131315] border border-[#4f4537]/30">
              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Nivel de Fidelidad</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as "Bronce" | "Plata" | "Oro")}
                  className="w-full h-9 px-3 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#f3be65] font-semibold focus:outline-none"
                >
                  <option value="Bronce">Bronce (0-99 pts)</option>
                  <option value="Plata">Plata (100-299 pts)</option>
                  <option value="Oro">Oro VIP (300+ pts)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Puntos Acumulados</label>
                <input
                  type="number"
                  min="0"
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#e5e1e4] font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Sellos Actuales (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={loyaltyStamps}
                  onChange={(e) => setLoyaltyStamps(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl bg-[#201f21] border border-[#4f4537]/30 text-xs text-[#e5e1e4] font-mono focus:outline-none"
                />
              </div>
            </div>

            {/* Visagismo & Cutting Specs (2 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Tipo de Cabello & Facciones</label>
                <input
                  type="text"
                  value={hairType}
                  onChange={(e) => setHairType(e.target.value)}
                  placeholder="Ej: Grueso, con remolino o lacio fino"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Estilo Habitual de Barbería</label>
                <input
                  type="text"
                  value={preferredStyle}
                  onChange={(e) => setPreferredStyle(e.target.value)}
                  placeholder="Ej: Mid Skin Fade Milimétrico"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Preferencia de Navaja / Cuchilla</label>
                <input
                  type="text"
                  value={bladePreference}
                  onChange={(e) => setBladePreference(e.target.value)}
                  placeholder="Ej: Navaja Tradicional Japonesa"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65]"
                />
              </div>

              <div>
                <label className="text-xs text-[#d3c4b2] block mb-1">Bebida de Cortesía Favorita</label>
                <select
                  value={beveragePreference}
                  onChange={(e) => setBeveragePreference(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#ffb77b] focus:outline-none"
                >
                  {BEVERAGE_PRESETS.map((bev) => (
                    <option key={bev} value={bev}>
                      {bev}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs text-[#d3c4b2] block mb-1">
                Notas Confidenciales & Alergias de Barbería
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observaciones de visagismo, alergias a lociones o talcos, temperatura de toallas..."
                className="w-full p-3.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] leading-relaxed"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#4f4537]/20">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs text-[#d3c4b2] font-semibold transition-colors"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs font-semibold shadow-md shadow-[#d4a24c]/20 hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">save</span>
                <span>{isSubmitting ? "Guardando..." : isEditing ? "Guardar Cambios" : "Registrar Cliente VIP"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
