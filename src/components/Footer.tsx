"use client";

import React from "react";
import { Scissors, MapPin, Phone, Mail, Clock, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer id="experiencia" className="border-t border-white/[0.08] bg-[#07080c] py-16 text-neutral-400 text-sm pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#d4af37] to-[#f59e0b] flex items-center justify-center text-[#090a0f]">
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
            <div className="flex items-center gap-3 pt-2 text-[#d4af37]">
              <a href="#" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors" title="Sitio Web">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors">
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Horarios */}
          <div className="space-y-3">
            <h4 className="text-white font-serif font-semibold text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#d4af37]" />
              Horarios de Atención
            </h4>
            <div className="text-xs space-y-1 text-neutral-400">
              <div className="flex justify-between py-1 border-b border-white/[0.04]">
                <span>Lunes a Viernes</span>
                <span className="text-white font-medium">09:30 - 20:00</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/[0.04]">
                <span>Sábados</span>
                <span className="text-white font-medium">10:00 - 19:30</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Domingos</span>
                <span className="text-[#f59e0b]">Cerrado</span>
              </div>
            </div>
          </div>

          {/* Ubicación */}
          <div className="space-y-3">
            <h4 className="text-white font-serif font-semibold text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#d4af37]" />
              Ubicación & Contacto
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Av. Apoquindo 4500, Local 12<br />
              Las Condes, Santiago de Chile.
            </p>
            <div className="text-xs space-y-1 text-neutral-300 pt-1">
              <div>WhatsApp: +56 9 8452 1190</div>
              <div>Email: reservas@galanor.cl</div>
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

