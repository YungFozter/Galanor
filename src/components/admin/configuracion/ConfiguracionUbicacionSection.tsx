"use client";

import React from "react";
import { SalonSettingsForm } from "./configuracionTypes";

interface ConfiguracionUbicacionSectionProps {
  form: SalonSettingsForm;
  onFormChange: (field: keyof SalonSettingsForm, value: string | number) => void;
}

export const ConfiguracionUbicacionSection: React.FC<ConfiguracionUbicacionSectionProps> = ({
  form,
  onFormChange,
}) => {
  const AMENITIES = [
    { icon: "local_parking", label: "Valet Parking Exclusivo", desc: "Estacionamiento privado gratuito" },
    { icon: "wifi", label: "Wi-Fi Fibra 500 Mbps", desc: "Conexión de alta velocidad" },
    { icon: "local_bar", label: "Barra Atelier de Cortesía", desc: "Whisky, café de autor y bebidas" },
    { icon: "face", label: "Estación de Visagismo", desc: "Diagnóstico facial personalizado" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form Details (7 cols) */}
      <div className="lg:col-span-7 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="pb-3 border-b border-[#4f4537]/20">
          <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">pin_drop</span>
            Localización Física
          </span>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e1e4] mt-0.5">
            Sede Principal & Puntos de Contacto
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[11px] uppercase font-semibold text-[#9c8f7e] block mb-1.5">
              Dirección del Salón
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => onFormChange("address", e.target.value)}
              placeholder="Ej: Av. San Martín, Equipetrol"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] uppercase font-semibold text-[#9c8f7e] block mb-1.5">
                Ciudad y Región
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => onFormChange("city", e.target.value)}
                placeholder="Ej: Santa Cruz, Bolivia"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] focus:outline-none focus:border-[#f3be65] transition-all"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase font-semibold text-[#9c8f7e] block mb-1.5">
                Teléfono / WhatsApp Oficial
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => onFormChange("phone", e.target.value)}
                placeholder="Ej: +591 72125280"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131315] border border-[#4f4537]/30 text-xs sm:text-sm text-[#e5e1e4] font-mono focus:outline-none focus:border-[#f3be65] transition-all"
              />
            </div>
          </div>
        </div>

        {/* Guest Hospitality Amenities */}
        <div className="pt-4 border-t border-[#4f4537]/20 space-y-3">
          <span className="text-[11px] uppercase font-semibold text-[#f3be65] block">
            Servicios y Amenidades Incluidas
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {AMENITIES.map((am) => (
              <div
                key={am.label}
                className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-[#353437] text-[#f3be65] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">{am.icon}</span>
                </div>
                <div>
                  <span className="font-semibold text-xs text-[#e5e1e4] block">
                    {am.label}
                  </span>
                  <span className="text-[10px] text-[#9c8f7e] block">
                    {am.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Styled Map Preview Card (5 cols) */}
      <div className="lg:col-span-5 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/35 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="pb-3 border-b border-[#4f4537]/20 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#f3be65] font-semibold block">
              Vista Satelital & Geoposición
            </span>
            <h4 className="font-display text-base font-semibold text-[#e5e1e4]">
              Equipetrol Central Studio
            </h4>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-[#22c55e]/15 text-[#22c55e] text-[10px] font-bold">
            Verificado
          </span>
        </div>

        {/* Visual Map Simulator */}
        <div className="relative w-full h-48 rounded-xl bg-[#131315] border border-[#4f4537]/40 overflow-hidden flex items-center justify-center group shadow-inner">
          <div className="absolute inset-0 bg-[radial-gradient(#4f4537_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />

          {/* Golden Pin with Pulsing Glow */}
          <div className="relative flex flex-col items-center z-10">
            <span className="w-3 h-3 rounded-full bg-[#f3be65] animate-ping absolute -top-1" />
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#d4a24c] to-[#f3be65] shadow-[0_0_20px_rgba(243,190,101,0.6)] flex items-center justify-center text-[#432c00]">
              <span className="material-symbols-outlined text-[22px]">content_cut</span>
            </div>
            <div className="mt-2 px-2.5 py-1 rounded-lg bg-[#0e0e10]/90 border border-[#f3be65]/40 text-[10px] font-mono text-[#f3be65] shadow-lg backdrop-blur-sm whitespace-nowrap">
              Galanor Studio • Equipetrol
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/20 space-y-1 text-xs">
          <span className="text-[#9c8f7e] block">Dirección confirmada:</span>
          <p className="font-semibold text-[#e5e1e4]">{form.address || "Av. San Martín, Equipetrol"}</p>
          <span className="text-[11px] text-[#f3be65]">{form.city || "Santa Cruz, Bolivia"}</span>
        </div>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${form.name || "Galanor"} ${form.address} ${form.city}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] text-xs font-semibold text-[#f3be65] hover:text-[#ffb77b] border border-[#f3be65]/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          <span>Abrir ubicación en Google Maps</span>
        </a>
      </div>
    </div>
  );
};
