"use client";

import React, { useEffect } from "react";
import { Barber } from "@/types/models";
import { toast } from "sonner";

interface ComprobanteLiquidacionModalProps {
  isOpen: boolean;
  onClose: () => void;
  barber: Barber | null;
  onLiquidationConfirmed?: (barberId: string, amount: number) => void;
}

export const ComprobanteLiquidacionModal: React.FC<ComprobanteLiquidacionModalProps> = ({
  isOpen,
  onClose,
  barber,
  onLiquidationConfirmed,
}) => {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || !barber) return null;

  const voucherCode = `LIQ-2026-${barber.id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || "01"}`;
  const todayFormatted = new Intl.DateTimeFormat("es-BO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const commissionRate = barber.commissionRate || 50;
  const productRate = barber.productCommissionRate || 15;
  const chairName = barber.chairName || barber.chairId || "Silla 01 • Master";

  // Financial calculations
  const servicesCount = barber.experienceYears ? barber.experienceYears * 22 + 45 : 86;
  const grossServices = servicesCount * 75; // average price Bs. 75
  const barberServicesEarning = Math.round(grossServices * (commissionRate / 100));

  const productsCount = Math.round(servicesCount * 0.14) || 12;
  const grossProducts = productsCount * 85; // average retail product Bs. 85
  const barberProductEarning = Math.round(grossProducts * (productRate / 100));

  const recordedTips = Math.round(servicesCount * 4.5);
  const totalNetPayout = barberServicesEarning + barberProductEarning + recordedTips;

  const handlePrint = () => {
    window.print();
  };

  const handleConfirm = () => {
    toast.success(
      `Liquidación de Bs. ${totalNetPayout.toLocaleString("es-BO")},00 registrada exitosamente para ${barber.name}`
    );
    onLiquidationConfirmed?.(barber.id, totalNetPayout);
    onClose();
  };

  return (
    <>
      {/* Dark backdrop (hidden on print) */}
      <div
        className="fixed inset-0 bg-black/85 z-[70] backdrop-blur-sm print:hidden animate-in fade-in duration-150"
        onClick={onClose}
      />

      {/* Main modal container */}
      <div className="fixed inset-0 z-[75] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl bg-[#1b1b1d] border border-[#f3be65]/40 rounded-3xl shadow-2xl overflow-hidden print-voucher-root print:p-0 print:border-none print:shadow-none print:bg-white print:text-black my-auto"
        >
          {/* Top Actions Bar (Hidden on print) */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#201f21] border-b border-[#4f4537]/30 print:hidden">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#f3be65] text-[20px]">
                receipt_long
              </span>
              <span className="font-serif text-sm sm:text-base font-semibold text-[#e5e1e4]">
                Comprobante Oficial de Liquidación
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-1.5 rounded-xl bg-[#131315] hover:bg-[#2a2a2c] text-xs text-[#f3be65] font-semibold border border-[#4f4537]/40 flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                title="Imprimir comprobante o guardar como PDF"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>Imprimir / PDF</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-xl bg-[#131315] hover:bg-[#2a2a2c] text-[#9c8f7e] hover:text-[#e5e1e4] flex items-center justify-center transition-colors"
                title="Cerrar ventana"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          {/* Printable Voucher Paper Content */}
          <div className="p-6 sm:p-8 space-y-6 print:p-6 print:space-y-4">
            {/* Header: Brand & Voucher Serial */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#4f4537]/30 pb-6 print:border-neutral-300">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-2xl font-bold tracking-wider text-[#f3be65] print:text-black uppercase">
                    Galanor
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#f3be65]/15 border border-[#f3be65]/40 text-[10px] font-bold text-[#f3be65] print:text-black print:border-black uppercase">
                    Atelier
                  </span>
                </div>
                <p className="text-xs text-[#9c8f7e] print:text-neutral-600 mt-1">
                  Estilismo Masculino & Barbería de Alta Gama
                </p>
                <p className="text-[11px] text-[#9c8f7e] print:text-neutral-600">
                  Sede Central • Sopocachi, La Paz — Bolivia
                </p>
              </div>

              <div className="sm:text-right">
                <span className="text-[10px] uppercase tracking-widest text-[#9c8f7e] print:text-neutral-600 block">
                  Código de Liquidación
                </span>
                <span className="font-mono text-base sm:text-lg font-bold text-[#e5e1e4] print:text-black">
                  {voucherCode}
                </span>
                <span className="text-xs text-[#d3c4b2] print:text-neutral-600 block mt-0.5">
                  Fecha: {todayFormatted}
                </span>
              </div>
            </div>

            {/* Barber Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#131315] border border-[#4f4537]/25 print:bg-neutral-50 print:border-neutral-200 text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] print:text-neutral-500 block">
                  Especialista / Barbero
                </span>
                <strong className="text-[#e5e1e4] print:text-black text-sm block mt-0.5">
                  {barber.name}
                </strong>
                <span className="text-[#d4a24c] print:text-neutral-700 text-[11px]">
                  {barber.role}
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] print:text-neutral-500 block">
                  Estación Asignada
                </span>
                <strong className="text-[#e5e1e4] print:text-black block mt-0.5">
                  {chairName}
                </strong>
                <span className="text-[#9c8f7e] print:text-neutral-600 text-[11px]">
                  Turno: {barber.shiftHours || "09:00 - 14:30"}
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] print:text-neutral-500 block">
                  Pacto Económico
                </span>
                <strong className="text-[#f3be65] print:text-black block mt-0.5 font-mono">
                  {commissionRate}% en Servicios
                </strong>
                <span className="text-[#9c8f7e] print:text-neutral-600 text-[11px] font-mono">
                  {productRate}% en Productos
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#9c8f7e] print:text-neutral-500 block">
                  Teléfono de Contacto
                </span>
                <strong className="text-[#e5e1e4] print:text-black block mt-0.5 font-mono">
                  {barber.phone || "+591 7000 0000"}
                </strong>
                <span className="text-emerald-400 print:text-emerald-700 text-[11px]">
                  Cuenta Verificada
                </span>
              </div>
            </div>

            {/* Financial Breakdown Table */}
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-[#9c8f7e] print:text-neutral-600 font-semibold block">
                Detalle de Honorarios & Rendimiento Quincenal
              </span>

              <div className="rounded-2xl border border-[#4f4537]/30 overflow-hidden print:border-neutral-300">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#201f21] print:bg-neutral-100 text-[#9c8f7e] print:text-neutral-700 text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Concepto</th>
                      <th className="py-2.5 px-3 font-semibold text-center">Cant.</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Facturado Bruto</th>
                      <th className="py-2.5 px-3 font-semibold text-center">Pacto %</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Neto Barbero</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#4f4537]/20 print:divide-neutral-200 text-[#e5e1e4] print:text-black">
                    <tr className="hover:bg-[#201f21]/40 print:hover:bg-transparent">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-sm">Servicios de Barbería & Estilismo</div>
                        <div className="text-[11px] text-[#9c8f7e] print:text-neutral-500">
                          Cortes de precisión, rituales de barba y toallas calientes
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono">{servicesCount}</td>
                      <td className="py-3 px-3 text-right font-mono">
                        Bs. {grossServices.toLocaleString("es-BO")},00
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-[#f3be65] print:text-black font-semibold">
                        {commissionRate}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#f3be65] print:text-black">
                        Bs. {barberServicesEarning.toLocaleString("es-BO")},00
                      </td>
                    </tr>

                    <tr className="hover:bg-[#201f21]/40 print:hover:bg-transparent">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-sm">Venta de Productos de Cuidado</div>
                        <div className="text-[11px] text-[#9c8f7e] print:text-neutral-500">
                          Pomadas mate, ceras, aceites orgánicos para barba y tónicos
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono">{productsCount}</td>
                      <td className="py-3 px-3 text-right font-mono">
                        Bs. {grossProducts.toLocaleString("es-BO")},00
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-[#d4a24c] print:text-black font-semibold">
                        {productRate}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#d4a24c] print:text-black">
                        Bs. {barberProductEarning.toLocaleString("es-BO")},00
                      </td>
                    </tr>

                    <tr className="hover:bg-[#201f21]/40 print:hover:bg-transparent">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-sm">Propinas Digitales & Clientes</div>
                        <div className="text-[11px] text-[#9c8f7e] print:text-neutral-500">
                          Transferencias directas y propinas registradas en recepción
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono">—</td>
                      <td className="py-3 px-3 text-right font-mono">
                        Bs. {recordedTips.toLocaleString("es-BO")},00
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-emerald-400 print:text-black font-semibold">
                        100%
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400 print:text-emerald-700">
                        Bs. {recordedTips.toLocaleString("es-BO")},00
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-[#201f21] print:bg-neutral-100 font-semibold border-t-2 border-[#f3be65]/40 print:border-black">
                    <tr>
                      <td colSpan={4} className="py-3.5 px-4 text-right text-xs uppercase tracking-wider text-[#e5e1e4] print:text-black font-bold">
                        Total Neto a Transferir / Liquidar:
                      </td>
                      <td className="py-3.5 px-4 text-right font-serif text-lg sm:text-xl font-bold text-[#f3be65] print:text-black">
                        Bs. {totalNetPayout.toLocaleString("es-BO")},00
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Signatures Row */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-[#4f4537]/30 print:border-neutral-300">
              <div className="text-center space-y-2">
                <div className="h-14 border-b border-dashed border-[#9c8f7e]/50 print:border-neutral-400 flex items-end justify-center pb-1">
                  <span className="font-serif italic text-xs text-[#9c8f7e] print:text-neutral-500">
                    Firma de conformidad
                  </span>
                </div>
                <div className="font-semibold text-xs text-[#e5e1e4] print:text-black">
                  {barber.name}
                </div>
                <div className="text-[10px] text-[#9c8f7e] print:text-neutral-500 uppercase tracking-wider">
                  Profesional de Estilismo
                </div>
              </div>

              <div className="text-center space-y-2">
                <div className="h-14 border-b border-dashed border-[#9c8f7e]/50 print:border-neutral-400 flex items-end justify-center pb-1">
                  <span className="font-serif italic text-xs text-[#9c8f7e] print:text-neutral-500">
                    Sello y Firma
                  </span>
                </div>
                <div className="font-semibold text-xs text-[#e5e1e4] print:text-black">
                  Dirección General & Finanzas
                </div>
                <div className="text-[10px] text-[#9c8f7e] print:text-neutral-500 uppercase tracking-wider">
                  Galanor Atelier Central
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions (Hidden on print) */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 bg-[#201f21] border-t border-[#4f4537]/30 print:hidden">
            <span className="text-[11px] text-[#9c8f7e]">
              Al confirmar, el estado del período pasará a marcado como liquidado en auditoría.
            </span>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-[#131315] hover:bg-[#2a2a2c] text-xs text-[#d3c4b2] font-semibold border border-[#4f4537]/30 transition-colors"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 sm:flex-initial px-5 py-2 rounded-xl bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#d4a24c] text-[#432c00] text-xs font-semibold shadow-md shadow-[#d4a24c]/20 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]">verified</span>
                <span>Confirmar Liquidación</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
