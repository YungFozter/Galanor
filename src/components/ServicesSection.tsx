"use client";

import React, { useState } from "react";
import { Service, ServiceCategory } from "@/types/barbershop";
import { formatPrice } from "@/lib/utils";
import { Clock, Sparkles, ArrowRight } from "lucide-react";

interface ServicesSectionProps {
  services: Service[];
  onSelectService: (service: Service) => void;
}

const CATEGORIES: { label: string; value: ServiceCategory }[] = [
  { label: "Todos", value: "all" },
  { label: "Cortes", value: "haircut" },
  { label: "Barba & Afeitado", value: "beard" },
  { label: "Combos Signature", value: "combo" },
  { label: "Tratamientos", value: "treatment" },
];

export function ServicesSection({ services, onSelectService }: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>("all");

  const filteredServices = services.filter((s) => {
    if (selectedCategory === "all") return true;
    return s.category === selectedCategory;
  });

  return (
    <section id="servicios" className="py-20 bg-[#0d0f16]/60 border-t border-white/[0.06] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Catálogo & Tendencias</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Servicios y Rituales de Autor
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base mt-3">
            Estándares de precisión y cosmética masculina disponibles en las barberías de la red Galanor.
          </p>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  selectedCategory === cat.value
                    ? "bg-[#d4af37] text-[#090a0f] font-semibold shadow-md shadow-[#d4af37]/20"
                    : "bg-[#141824] text-neutral-400 hover:text-white hover:bg-[#1a2030] border border-white/5"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group relative rounded-2xl bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/40 p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50"
            >
              {service.popular && (
                <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f4d171] text-[11px] font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Popular
                </div>
              )}

              <div>
                <h3 className="text-lg font-bold text-white group-hover:text-[#f4d171] transition-colors font-serif pr-16">
                  {service.name}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-2 line-clamp-3 leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                    <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>{service.durationMinutes} minutos</span>
                  </div>
                  <div className="text-xl font-bold text-white mt-1">
                    {formatPrice(service.price)}
                  </div>
                </div>

                <button
                  onClick={() => onSelectService(service)}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] group-hover:bg-[#d4af37] text-white group-hover:text-[#090a0f] text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5"
                >
                  <span>Reservar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

