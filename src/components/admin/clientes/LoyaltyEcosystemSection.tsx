"use client";

import React from "react";
import { Client } from "@/types/models";
import { toast } from "sonner";

interface LoyaltyEcosystemSectionProps {
  topClients: Client[];
  onSelectClient?: (client: Client) => void;
}

export const LoyaltyEcosystemSection: React.FC<LoyaltyEcosystemSectionProps> = ({
  topClients,
  onSelectClient,
}) => {
  return (
    <div className="space-y-4 pt-4 border-t border-[#4f4537]/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#f3be65]/20 text-[#f3be65] flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-[20px]">rewarded_ads</span>
          </div>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#e5e1e4]">
              Ecosistema de Recompensas & Fidelidad
            </h2>
            <p className="text-xs text-[#9c8f7e]">
              Reglas de acumulación, catálogo de canjes de barbería y cuadro de honor de clientes VIP
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toast.info("Auditoría de puntos y ledger histórico disponible")}
          className="hidden sm:flex items-center gap-1.5 text-[#f3be65] text-xs font-semibold hover:underline"
        >
          <span>Auditoría de puntos</span>
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>
      </div>

      {/* 3-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Column 1: Niveles & Reglas de Fidelización */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg font-semibold text-[#e5e1e4]">
                Niveles & Reglas
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#f3be65]/10 text-[#f3be65] border border-[#f3be65]/30 uppercase tracking-wider">
                Configurado
              </span>
            </div>

            {/* Golden Rule Banner */}
            <div className="p-3.5 rounded-xl bg-[#131315] border-l-4 border-[#f3be65] flex items-center gap-3">
              <span className="material-symbols-outlined text-[#f3be65] text-[24px]">
                monetization_on
              </span>
              <div className="flex flex-col text-xs">
                <span className="font-semibold text-[#e5e1e4]">Regla Básica de Puntos</span>
                <span className="text-[#9c8f7e]">
                  <strong className="text-[#f3be65] font-semibold">1 punto</strong> por cada{" "}
                  <strong className="text-[#f3be65] font-semibold">Bs. 10</strong> gastados en salón
                </span>
              </div>
            </div>

            {/* Hierarchy Progress */}
            <div className="space-y-2.5 text-xs">
              {/* Bronce */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#ffb77b] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#ffb77b]" /> Nivel Bronce (0 - 99 pts)
                  </span>
                  <span className="text-[11px] text-[#9c8f7e]">Base Inicial</span>
                </div>
                <p className="text-[11px] text-[#9c8f7e]">
                  Beneficio: 5% de descuento en productos de vitrina (pomadas y tónicos).
                </p>
              </div>

              {/* Plata */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#c8c6ca] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#c8c6ca]" /> Nivel Plata (100 - 299 pts)
                  </span>
                  <span className="text-[11px] text-[#c8c6ca]">Frecuentes</span>
                </div>
                <p className="text-[11px] text-[#9c8f7e]">
                  Beneficio: Café Espresso Doble o Whisky cortesía + 10% desc en productos.
                </p>
              </div>

              {/* Oro VIP */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#f3be65]/40 space-y-1 relative overflow-hidden shadow-sm">
                <div className="absolute inset-0 bg-[#f3be65]/5 pointer-events-none" />
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#f3be65] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#f3be65] animate-pulse" /> Nivel Oro VIP (300+ pts)
                  </span>
                  <span className="text-[11px] text-[#f3be65] font-bold">VIP Honor</span>
                </div>
                <p className="text-[11px] text-[#d3c4b2]">
                  Turnos prioritarios en fin de semana, toalla caliente extra y canjes gratis.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-between text-xs text-[#9c8f7e]">
            <span>Vencimiento: 365 días</span>
            <span className="text-emerald-400 font-semibold">100% Automatizado</span>
          </div>
        </div>

        {/* Column 2: Catálogo de Recompensas Activas */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-serif text-lg font-semibold text-[#e5e1e4]">
                  Catálogo Canjeable
                </span>
                <span className="text-xs text-[#9c8f7e] block">
                  4 servicios y beneficios de fidelidad
                </span>
              </div>
              <span className="material-symbols-outlined text-[#f3be65] text-[22px]">redeem</span>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Item 1 */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between gap-3 hover:border-[#f3be65]/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#131315] flex items-center justify-center text-[#f3be65]">
                    <span className="material-symbols-outlined text-[18px]">content_cut</span>
                  </div>
                  <div>
                    <div className="font-semibold text-[#e5e1e4]">Corte de Autor Gratis</div>
                    <span className="text-[11px] text-[#9c8f7e]">Corte completo + toalla</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-[#f3be65] text-sm block">
                    500 pts
                  </span>
                  <span className="text-[10px] text-emerald-400">14 canjes</span>
                </div>
              </div>

              {/* Item 2 */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between gap-3 hover:border-[#f3be65]/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#131315] flex items-center justify-center text-[#ffb77b]">
                    <span className="material-symbols-outlined text-[18px]">face</span>
                  </div>
                  <div>
                    <div className="font-semibold text-[#e5e1e4]">Perfilado de Barba Ritual</div>
                    <span className="text-[11px] text-[#9c8f7e]">Toalla caliente + navaja</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-[#f3be65] text-sm block">
                    200 pts
                  </span>
                  <span className="text-[10px] text-emerald-400">28 canjes</span>
                </div>
              </div>

              {/* Item 3 */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between gap-3 hover:border-[#f3be65]/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#131315] flex items-center justify-center text-[#c8c6ca]">
                    <span className="material-symbols-outlined text-[18px]">spa</span>
                  </div>
                  <div>
                    <div className="font-semibold text-[#e5e1e4]">Tratamiento Capilar Ozono</div>
                    <span className="text-[11px] text-[#9c8f7e]">Nutrición cuero cabelludo</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-[#f3be65] text-sm block">
                    350 pts
                  </span>
                  <span className="text-[10px] text-emerald-400">9 canjes</span>
                </div>
              </div>

              {/* Item 4 */}
              <div className="p-3 rounded-xl bg-[#201f21] border border-[#4f4537]/25 flex items-center justify-between gap-3 hover:border-[#f3be65]/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#131315] flex items-center justify-center text-[#d3c4b2]">
                    <span className="material-symbols-outlined text-[18px]">inventory_2</span>
                  </div>
                  <div>
                    <div className="font-semibold text-[#e5e1e4]">Pomada Mate Premium</div>
                    <span className="text-[11px] text-[#9c8f7e]">Lata 100g BarberOS</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-[#f3be65] text-sm block">
                    150 pts
                  </span>
                  <span className="text-[10px] text-emerald-400">42 canjes</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-between">
            <span className="text-xs text-[#9c8f7e]">Canjeable en recepción</span>
            <button
              type="button"
              onClick={() => toast.success("Configuración de catálogo abierta")}
              className="px-3 py-1.5 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#f3be65] text-xs font-semibold border border-[#4f4537]/30 flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">add_circle</span>
              <span>Añadir Recompensa</span>
            </button>
          </div>
        </div>

        {/* Column 3: Miembros de Honor (All-Time Salon Hall of Fame) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 shadow-md flex flex-col justify-between space-y-4 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-[#f3be65]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-serif text-lg font-semibold text-[#e5e1e4]">
                  Miembros de Honor
                </span>
                <span className="text-xs text-[#f3be65] font-semibold block">
                  Top All-Time Salon Hall
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#f3be65]/20 text-[#f3be65] flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[20px]">emoji_events</span>
              </div>
            </div>

            {/* Podium Ranking */}
            <div className="space-y-3">
              {topClients.slice(0, 3).map((client, idx) => {
                const medals = ["🥇", "🥈", "🥉"];

                return (
                  <div
                    key={client.id}
                    onClick={() => onSelectClient?.(client)}
                    className="p-3.5 rounded-xl bg-[#201f21] border border-[#4f4537]/30 flex items-center justify-between gap-3 hover:border-[#f3be65]/50 transition-colors cursor-pointer group shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-lg shrink-0">{medals[idx] || "⭐"}</span>
                      <img
                        src={
                          client.avatar ||
                          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                        }
                        alt={client.name}
                        className="w-10 h-10 rounded-xl object-cover border border-[#4f4537]/40 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-xs sm:text-sm text-[#e5e1e4] group-hover:text-[#f3be65] transition-colors truncate">
                          {client.name}
                        </div>
                        <span className="text-[11px] text-[#9c8f7e] truncate block">
                          {client.totalVisits} visitas • {client.preferredBarberName || "Galanor VIP"}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-serif font-bold text-sm text-[#f3be65] block">
                        {client.points} pts
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold">
                        Nivel {client.tier}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#4f4537]/20 flex items-center justify-between text-xs text-[#9c8f7e]">
            <span>Reconocimiento exclusivo</span>
            <span className="text-[#f3be65] font-semibold">Cortesía Premium</span>
          </div>
        </div>
      </div>
    </div>
  );
};
