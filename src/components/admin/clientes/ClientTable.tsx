"use client";

import React from "react";
import { Client } from "@/types/models";

interface ClientTableProps {
  clients: Client[];
  onViewClient: (client: Client) => void;
  onEditClient: (client: Client) => void;
  canEdit?: boolean;
}

export const ClientTable: React.FC<ClientTableProps> = ({
  clients,
  onViewClient,
  onEditClient,
  canEdit = true,
}) => {
  if (clients.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 space-y-3">
        <span className="material-symbols-outlined text-[44px] text-[#9c8f7e]">
          person_search
        </span>
        <h3 className="font-serif text-lg text-[#e5e1e4]">
          No se encontraron clientes
        </h3>
        <p className="text-xs text-[#9c8f7e] max-w-sm mx-auto">
          No hay ningún cliente que coincida con los filtros de búsqueda o nivel seleccionado.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/30 overflow-hidden shadow-lg">
      {/* Desktop Table View (Hidden on mobile < md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#201f21] text-[#9c8f7e] uppercase tracking-wider text-[11px] font-semibold border-b border-[#4f4537]/25">
              <th className="py-3.5 px-4">Cliente</th>
              <th className="py-3.5 px-4">Teléfono & Contacto</th>
              <th className="py-3.5 px-4">Barbero Preferido</th>
              <th className="py-3.5 px-4">Última Visita</th>
              <th className="py-3.5 px-4 text-center">Visitas</th>
              <th className="py-3.5 px-4">Saldo Puntos</th>
              <th className="py-3.5 px-4">Nivel VIP</th>
              <th className="py-3.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4f4537]/15 text-[#e5e1e4]">
            {clients.map((client) => {
              const cleanPhone = client.phone.replace(/[^0-9]/g, "");
              const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                `Hola ${client.name}, te contactamos desde Galanor Atelier respecto a tu membresía y próximas reservas.`
              )}`;

              const isGold = client.tier === "Oro";
              const isSilver = client.tier === "Plata";

              return (
                <tr
                  key={client.id}
                  className="hover:bg-[#201f21]/60 transition-colors group"
                >
                  {/* Client Info */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={
                            client.avatar ||
                            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                          }
                          alt={client.name}
                          loading="lazy"
                          decoding="async"
                          className="w-10 h-10 rounded-full object-cover border border-[#4f4537]/40 shadow-inner"
                        />
                        {isGold && (
                          <span
                            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#f3be65] text-[#432c00] flex items-center justify-center text-[10px] font-bold shadow-sm"
                            title="Miembro Oro VIP"
                          >
                            ★
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col min-w-0">
                        <span
                          onClick={() => onViewClient(client)}
                          className="font-semibold text-[#e5e1e4] group-hover:text-[#f3be65] transition-colors cursor-pointer flex items-center gap-1.5 truncate"
                        >
                          <span className="truncate">{client.name}</span>
                          {isGold && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-[#f3be65]/20 text-[#f3be65] font-bold uppercase tracking-wider shrink-0">
                              VIP
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-[#9c8f7e] truncate">
                          {client.email || "Sin correo"}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Phone & Direct WhatsApp */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#d3c4b2]">
                        {client.phone}
                      </span>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-7 h-7 rounded-lg bg-[#201f21] hover:bg-[#25D366]/20 border border-[#4f4537]/30 text-[#25D366] flex items-center justify-center transition-all shadow-sm"
                        title="Abrir chat en WhatsApp directo"
                      >
                        <span className="material-symbols-outlined text-[15px]">chat</span>
                      </a>
                    </div>
                  </td>

                  {/* Preferred Barber */}
                  <td className="py-4 px-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-[#e5e1e4]">
                        {client.preferredBarberName || "Sin barbero fijo"}
                      </span>
                      <span className="text-[11px] text-[#f3be65] truncate max-w-[130px]">
                        {client.preferredStyle || "Estilismo Masculino"}
                      </span>
                    </div>
                  </td>

                  {/* Last Visit */}
                  <td className="py-4 px-4">
                    <div className="flex flex-col">
                      <span className="text-[#e5e1e4] font-medium flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            client.status === "inactive"
                              ? "bg-red-400"
                              : isGold
                              ? "bg-[#f3be65] animate-pulse"
                              : "bg-emerald-400"
                          }`}
                        />
                        <span>
                          {client.lastVisit
                            ? new Intl.DateTimeFormat("es-BO", {
                                day: "numeric",
                                month: "short",
                              }).format(new Date(client.lastVisit))
                            : "Reciente"}
                        </span>
                      </span>
                      <span className="text-[11px] text-[#9c8f7e] truncate max-w-[140px]">
                        {client.notes || "Servicio recurrente"}
                      </span>
                    </div>
                  </td>

                  {/* Total Visits */}
                  <td className="py-4 px-4 text-center">
                    <span className="font-serif text-base font-bold text-[#e5e1e4]">
                      {client.totalVisits}
                    </span>
                  </td>

                  {/* Loyalty Points */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1.5 text-[#f3be65] font-semibold">
                      <span className="material-symbols-outlined text-[18px]">
                        monetization_on
                      </span>
                      <span className="font-mono text-sm">{client.points}</span>
                      <span className="text-[10px] text-[#9c8f7e] font-normal">pts</span>
                    </div>
                  </td>

                  {/* Tier Badge */}
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        isGold
                          ? "bg-gradient-to-r from-[#f3be65]/20 to-[#ffb77b]/20 text-[#f3be65] border-[#f3be65]/40 shadow-sm"
                          : isSilver
                          ? "bg-[#c8c6ca]/15 text-[#c8c6ca] border-[#c8c6ca]/40"
                          : "bg-[#ffb77b]/15 text-[#ffb77b] border-[#ffb77b]/40"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {isGold ? "military_tech" : isSilver ? "stars" : "shield"}
                      </span>
                      <span>{client.tier}</span>
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewClient(client)}
                        className="w-8 h-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#f3be65] flex items-center justify-center transition-all border border-[#4f4537]/30 shadow-sm"
                        title="Ver ficha técnica completa y tarjeta de fidelidad"
                      >
                        <span className="material-symbols-outlined text-[17px]">
                          folder_shared
                        </span>
                      </button>

                      <a
                        href={`/admin/agenda?clientId=${client.id}&clientName=${encodeURIComponent(
                          client.name
                        )}`}
                        className="w-8 h-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#f3be65] flex items-center justify-center transition-all border border-[#4f4537]/30 shadow-sm"
                        title="Agendar nueva cita directa"
                      >
                        <span className="material-symbols-outlined text-[17px]">
                          calendar_add_on
                        </span>
                      </a>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEditClient(client)}
                          className="w-8 h-8 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#f3be65] flex items-center justify-center transition-all border border-[#4f4537]/30 shadow-sm"
                          title="Editar datos del cliente"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            edit
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (Visible only on mobile < md) */}
      <div className="md:hidden divide-y divide-[#4f4537]/20">
        {clients.map((client) => {
          const cleanPhone = client.phone.replace(/[^0-9]/g, "");
          const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Hola ${client.name}, te contactamos desde Galanor Atelier.`
          )}`;
          const isGold = client.tier === "Oro";

          return (
            <div
              key={client.id}
              className="p-4 space-y-3 hover:bg-[#201f21]/40 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      client.avatar ||
                      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                    }
                    alt={client.name}
                    className="w-12 h-12 rounded-xl object-cover border border-[#4f4537]/40"
                  />
                  <div>
                    <h4
                      onClick={() => onViewClient(client)}
                      className="font-serif text-base font-semibold text-[#e5e1e4] hover:text-[#f3be65] cursor-pointer"
                    >
                      {client.name}
                    </h4>
                    <span className="text-xs text-[#9c8f7e] block">
                      {client.preferredBarberName
                        ? `Barbero: ${client.preferredBarberName}`
                        : client.phone}
                    </span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    isGold
                      ? "bg-[#f3be65]/20 text-[#f3be65] border-[#f3be65]/40"
                      : "bg-[#201f21] text-[#d3c4b2] border-[#4f4537]/30"
                  }`}
                >
                  {client.tier}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-[#4f4537]/20">
                <div className="flex items-center gap-1.5 text-[#f3be65] font-semibold font-mono">
                  <span className="material-symbols-outlined text-[16px]">
                    monetization_on
                  </span>
                  <span>{client.points} pts</span>
                  <span className="text-[#9c8f7e] text-[11px] font-normal">
                    • {client.totalVisits} visitas
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-[#201f21] text-[#25D366] flex items-center justify-center border border-[#4f4537]/30"
                  >
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onViewClient(client)}
                    className="px-3 py-1.5 rounded-lg bg-[#201f21] text-xs font-semibold text-[#f3be65] border border-[#4f4537]/30"
                  >
                    Ver Ficha
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
