"use client";

import React from "react";

interface PoliciesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PoliciesModal({ isOpen, onClose }: PoliciesModalProps) {
  if (!isOpen) return null;

  const policies = [
    {
      icon: "qr_code_scanner",
      title: "Métodos de Pago en Local (Bs.)",
      description:
        "No solicitamos tarjetas ni cobros por adelantado en la web. Abonas directamente en la barbería al finalizar tu servicio mediante Efectivo (Bolivianos), QR Simple habilitado para todos los bancos de Bolivia o transferencia.",
    },
    {
      icon: "schedule",
      title: "Tolerancia de Puntualidad (10 Minutos)",
      description:
        "Respetamos el tiempo de cada cliente. Contamos con una tolerancia máxima de 10 minutos sobre la hora pactada; pasado ese lapso, el turno podría reprogramarse para no afectar la agenda.",
    },
    {
      icon: "event_repeat",
      title: "Cancelación & Reprogramación Sin Cargo",
      description:
        "Puedes cancelar o modificar tu cita de forma gratuita hasta 2 horas antes de tu horario desde la opción 'Consultar Mi Cita' del menú superior.",
    },
    {
      icon: "verified",
      title: "Garantía de Satisfacción Galanor",
      description:
        "Si tu corte o perfilado requiere algún ajuste de detalle dentro de las primeras 48 horas, lo realizamos sin costo adicional.",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="animate-modal-pop relative w-full max-w-lg bg-[#131315] border border-[#4f4537]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.07] flex items-center justify-between bg-[#1b1b1d]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#f3be65]/15 border border-[#f3be65]/30 flex items-center justify-center text-[#f3be65]">
              <span className="material-symbols-outlined text-[22px]">
                verified_user
              </span>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Políticas de Reserva & Pagos
              </h3>
              <p className="text-xs text-[#9c8f7e]">
                Transparencia y compromiso en cada atención
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {policies.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#1b1b1d] border border-[#4f4537]/30 flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-lg bg-[#f3be65]/10 border border-[#f3be65]/25 flex items-center justify-center text-[#f3be65] shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[20px]">
                  {item.icon}
                </span>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">{item.title}</h4>
                <p className="text-xs text-[#9c8f7e] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.06] bg-[#161618] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#f3be65] to-[#d4a24c] text-[#281900] font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

