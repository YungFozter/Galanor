"use client";

import React from "react";
import { Scissors, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer id="experiencia" className="border-t border-white/[0.08] bg-[#07080c] py-16 text-neutral-400 text-sm pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 sm:gap-12">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#d4af37] to-[#f59e0b] flex items-center justify-center text-[#090a0f]">
                <Scissors className="w-4 h-4 transform -rotate-45" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-wider">
                GALANOR
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              Estudio de barbería contemporánea con enfoque en la atención personalizada,
              técnicas de alta precisión y bienestar masculino.
            </p>
          </div>

          {/* Contacto */}
          <div className="space-y-3">
            <h4 className="text-white font-serif font-semibold text-sm flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#d4af37]" />
              Contáctanos
            </h4>
            <div className="text-xs space-y-2 text-neutral-300 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-neutral-400">WhatsApp:</span>
                <a
                  href="https://wa.me/59172125280"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#d4af37] transition-colors font-medium"
                >
                  +591 72125280
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-neutral-400">Email:</span>
                <a
                  href="mailto:yfozter@gmail.com"
                  className="text-white hover:text-[#d4af37] transition-colors font-medium"
                >
                  yfozter@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Garantía */}
          <div className="space-y-3">
            <h4 className="text-white font-serif font-semibold text-sm">
              Garantía de Satisfacción
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Si tu corte o barba requiere algún ajuste menor dentro de los primeros 3 días,
              lo realizamos sin costo adicional para que tu estilo luzca siempre impecable.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© 2026 Galanor Barber Studio. Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-neutral-300">Términos del Servicio</a>
            <a href="#" className="hover:text-neutral-300">Política de Privacidad</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
