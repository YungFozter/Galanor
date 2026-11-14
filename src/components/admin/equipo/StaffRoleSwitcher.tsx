"use client";

import React, { useState, useRef, useEffect } from "react";
import { useStaffAuth } from "@/contexts/StaffAuthContext";
import { StaffRole } from "@/types/barberTeam";
import { toast } from "sonner";

interface StaffRoleSwitcherProps {
  availableBarbers?: Array<{ id: string; name: string }>;
}

export const StaffRoleSwitcher: React.FC<StaffRoleSwitcherProps> = ({
  availableBarbers = [
    { id: "barb-1", name: "Matías Gallegos" },
    { id: "barb-2", name: "Lucas Valenzuela" },
    { id: "barb-3", name: "Sebastián Reyes" },
    { id: "barb-4", name: "Tomás Benítez" },
  ],
}) => {
  const { currentRole, currentBarberId, currentBarberName, setStaffRole } = useStaffAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectRole = (role: StaffRole, barberId?: string, barberName?: string) => {
    setStaffRole(role, barberId, barberName);
    setIsOpen(false);

    if (role === "jefe") {
      toast.info("Vista restaurada: 👑 Modo Jefe (Control Total)");
    } else if (role === "recepcion") {
      toast.info("Auditoría: 📋 Vista Recepción (Comisiones y bajas bloqueadas)");
    } else {
      toast.info(`Auditoría: 💈 Vista Barbero (${barberName || "Especialista"})`);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Switcher Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 h-9 px-3 rounded-xl bg-[#201f21] hover:bg-[#2a2a2c] border border-[#d4a24c]/40 text-xs font-semibold text-[#f3be65] transition-all shadow-sm hover:border-[#f3be65]"
        title="Cambiar perspectiva de visualización (Auditoría de Roles)"
      >
        <span className="material-symbols-outlined text-[16px] text-[#d4a24c]">
          visibility
        </span>
        <span className="text-[#9c8f7e] font-normal hidden sm:inline">Auditar:</span>
        <span className="flex items-center gap-1 text-[#e5e1e4]">
          {currentRole === "jefe" && "👑 Jefe (Dueño)"}
          {currentRole === "recepcion" && "📋 Recepción"}
          {currentRole === "barbero" && `💈 Barbero (${currentBarberName.split(" ")[0]})`}
        </span>
        <span className="material-symbols-outlined text-[15px] text-[#9c8f7e]">
          expand_more
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-11 w-72 rounded-2xl bg-[#1b1b1d] border border-[#4f4537]/50 shadow-2xl p-2 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-2 border-b border-[#4f4537]/25 text-[11px] text-[#9c8f7e]">
            <span className="font-semibold text-[#f3be65] uppercase tracking-wider block">
              Auditoría de Permisos (RBAC)
            </span>
            <span>Simula la experiencia de cada rol en tiempo real:</span>
          </div>

          {/* Option: JEFE */}
          <button
            type="button"
            onClick={() => handleSelectRole("jefe")}
            className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-all text-xs ${
              currentRole === "jefe"
                ? "bg-[#2a2a2c] text-[#f3be65] border border-[#f3be65]/30 font-semibold"
                : "text-[#d3c4b2] hover:bg-[#201f21] hover:text-[#e5e1e4]"
            }`}
          >
            <span className="text-base leading-none">👑</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Jefe / Propietario</span>
                {currentRole === "jefe" && (
                  <span className="text-[10px] text-[#f3be65] uppercase font-bold">Activo</span>
                )}
              </div>
              <p className="text-[10px] text-[#9c8f7e] mt-0.5 leading-tight font-normal">
                Control absoluto, altas/bajas, comisiones y finanzas confidenciales.
              </p>
            </div>
          </button>

          {/* Option: RECEPCION */}
          <button
            type="button"
            onClick={() => handleSelectRole("recepcion")}
            className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-all text-xs ${
              currentRole === "recepcion"
                ? "bg-[#2a2a2c] text-[#f3be65] border border-[#f3be65]/30 font-semibold"
                : "text-[#d3c4b2] hover:bg-[#201f21] hover:text-[#e5e1e4]"
            }`}
          >
            <span className="text-base leading-none">📋</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Recepción / Mostrador</span>
                {currentRole === "recepcion" && (
                  <span className="text-[10px] text-[#f3be65] uppercase font-bold">Activo</span>
                )}
              </div>
              <p className="text-[10px] text-[#9c8f7e] mt-0.5 leading-tight font-normal">
                Supervisión en vivo de sillas. Finanzas y mesa comercial bloqueadas.
              </p>
            </div>
          </button>

          {/* Option: BARBERO */}
          <div className="pt-1 border-t border-[#4f4537]/20">
            <span className="px-2.5 py-1 text-[10px] uppercase font-semibold text-[#9c8f7e] block">
              💈 Modo Barbero (Especialista)
            </span>
            <div className="space-y-0.5">
              {availableBarbers.slice(0, 3).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectRole("barbero", b.id, b.name)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-all text-xs ${
                    currentRole === "barbero" && currentBarberId === b.id
                      ? "bg-[#2a2a2c] text-[#f3be65] font-semibold"
                      : "text-[#d3c4b2] hover:bg-[#201f21] hover:text-[#e5e1e4]"
                  }`}
                >
                  <span className="truncate">{b.name}</span>
                  {currentRole === "barbero" && currentBarberId === b.id && (
                    <span className="text-[10px] text-[#f3be65] font-bold">Activo</span>
                  )}
                </button>
              ))}
            </div>
            <p className="px-2.5 py-1 text-[10px] text-[#9c8f7e] leading-tight">
              Solo ve su puesto, sus citas y sus comisiones personales.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
