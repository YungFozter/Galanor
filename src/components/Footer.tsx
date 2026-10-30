"use client";

import React from "react";
import { Scissors, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer
      id="experiencia"
      className="border-t border-white/[0.08] bg-[#07080c] py-16 text-neutral-400 text-sm pb-24 md:pb-16 text-center"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 sm:gap-12 items-start justify-items-center">
          {/* Brand info */}
          <div className="space-y-3 flex flex-col items-center text-center max-w-sm">
            <div className="flex items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#d4af37] to-[#f59e0b] flex items-center justify-center text-[#090a0f] shadow-md shadow-[#d4af37]/20">
                <Scissors className="w-4 h-4 transform -rotate-45" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-wider">
                GALANOR
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Estudio de barbería contemporánea con enfoque en la atención personalizada,
              técnicas de alta precisión y bienestar masculino.
            </p>
          </div>

          {/* Contacto */}
          <div className="space-y-3 flex flex-col items-center text-center">
            <h4 className="text-white font-serif font-semibold text-sm flex items-center justify-center gap-2">
              <span>Contáctanos</span>
            </h4>
            <div className="text-xs space-y-3 text-neutral-300 pt-1 flex flex-col items-center">
              {/* WhatsApp Item */}
              <a
                href="https://wa.me/59172125280"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-[#22c55e]/50 hover:bg-[#22c55e]/10 transition-all text-neutral-300 hover:text-white"
                title="Escríbenos a WhatsApp"
              >
                <div className="w-7 h-7 rounded-lg bg-[#22c55e]/20 text-[#22c55e] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-neutral-400 block leading-tight">WhatsApp</span>
                  <span className="text-xs font-semibold text-white group-hover:text-[#22c55e] transition-colors">
                    +591 72125280
                  </span>
                </div>
              </a>

              {/* Email Item */}
              <a
                href="mailto:yfozter@gmail.com"
                className="group flex items-center justify-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-[#d4af37]/50 hover:bg-[#d4af37]/10 transition-all text-neutral-300 hover:text-white"
                title="Envíanos un correo"
              >
                <div className="w-7 h-7 rounded-lg bg-[#d4af37]/20 text-[#f4d171] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-neutral-400 block leading-tight">Correo</span>
                  <span className="text-xs font-semibold text-white group-hover:text-[#f4d171] transition-colors">
                    yfozter@gmail.com
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Garantía */}
          <div className="space-y-3 flex flex-col items-center text-center max-w-sm">
            <h4 className="text-white font-serif font-semibold text-sm">
              Garantía de Satisfacción
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Si tu corte o barba requiere algún ajuste menor dentro de los primeros 3 días,
              lo realizamos sin costo adicional para que tu estilo luzca siempre impecable.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-center text-xs text-neutral-500 gap-6 text-center">
          <p>© 2026 Galanor Barber Studio. Todos los derechos reservados.</p>
          <div className="flex items-center justify-center gap-4">
            <a href="#" className="hover:text-neutral-300 transition-colors">
              Términos del Servicio
            </a>
            <span className="text-neutral-600">•</span>
            <a href="#" className="hover:text-neutral-300 transition-colors">
              Política de Privacidad
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
