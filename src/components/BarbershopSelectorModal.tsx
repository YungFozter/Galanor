"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Tenant } from "@/types/models";
import { X, Search, MapPin, Store, ChevronRight, Star, Sparkles } from "lucide-react";

interface BarbershopSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BarbershopSelectorModal({
  isOpen,
  onClose,
}: BarbershopSelectorModalProps) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    async function loadTenants() {
      try {
        const res = await fetch("/api/tenants");
        const data = await res.json();
        if (Array.isArray(data)) {
          setTenants(data);
        }
      } catch (err) {
        console.error("Error loading barbershops:", err);
      } finally {
        setLoading(false);
      }
    }

    loadTenants();
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredTenants = tenants.filter((t) => {
    const term = searchTerm.toLowerCase();
    return (
      t.name.toLowerCase().includes(term) ||
      (t.city && t.city.toLowerCase().includes(term)) ||
      (t.address && t.address.toLowerCase().includes(term))
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="animate-modal-pop relative w-full max-w-2xl bg-[#11141c] border border-white/10 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between bg-[#151924]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#d4af37] to-[#f59e0b] flex items-center justify-center text-[#090a0f] shadow-md shadow-[#d4af37]/20">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-lg">
                Selecciona tu Barbería
              </h3>
              <p className="text-xs text-neutral-400">
                Elige el estudio donde deseas agendar tu turno
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre de barbería o ciudad (ej: Santa Cruz, La Paz)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090a0f] border border-white/10 text-white text-xs sm:text-sm placeholder-neutral-500 focus:outline-none focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Barbershop List */}
        <div className="p-6 pt-3 space-y-3 max-h-[420px] overflow-y-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              Cargando barberías disponibles...
            </div>
          ) : filteredTenants.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-neutral-400">
                No se encontraron barberías con esa búsqueda.
              </p>
              <button
                onClick={() => setSearchTerm("")}
                className="text-xs text-[#d4af37] hover:underline"
              >
                Ver todas las barberías
              </button>
            </div>
          ) : (
            filteredTenants.map((b) => (
              <Link
                key={b.id}
                href={`/${b.slug}/reservar`}
                onClick={onClose}
                className="group p-4 rounded-xl bg-[#141824] border border-white/5 hover:border-[#d4af37]/50 hover:bg-[#1a2030] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 block"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-base text-white group-hover:text-[#f4d171] transition-colors">
                      {b.name}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f4d171] text-[10px] font-semibold">
                      <Star className="w-3 h-3 fill-[#f4d171]" />
                      <span>4.9</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                    <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>{b.city || "Bolivia"}</span>
                    {b.address && (
                      <>
                        <span>•</span>
                        <span className="text-neutral-500 truncate max-w-xs">{b.address}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-500 pt-0.5">
                    <span className="text-[#22c55e]">● Abierto</span>
                    <span>•</span>
                    <span>{b.chairsCount || 4} sillones disponibles</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#f59e0b] text-[#090a0f] text-xs font-bold shadow-md shadow-[#d4af37]/20 group-hover:shadow-[#d4af37]/40 flex items-center gap-1.5 transition-all">
                    <span>Ver & Reservar</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Footer info for salon owners */}
        <div className="px-6 py-4 bg-[#0c0e15] border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>¿Eres dueño de una barbería?</span>
          </div>
          <Link
            href="/registro"
            onClick={onClose}
            className="text-[#f4d171] font-semibold hover:underline"
          >
            Registra tu local en Galanor →
          </Link>
        </div>
      </div>
    </div>
  );
}

