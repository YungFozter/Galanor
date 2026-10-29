"use client";

import React from "react";
import { Barber } from "@/types/barbershop";
import { Star, Award, Calendar } from "lucide-react";

interface BarbersSectionProps {
  barbers: Barber[];
  onSelectBarber: (barber: Barber) => void;
}

export function BarbersSection({ barbers, onSelectBarber }: BarbersSectionProps) {
  return (
    <section id="barberos" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>El Equipo</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Maestros del Oficio
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base mt-3">
            Profesionales apasionados, dedicados a perfeccionar tu corte y estilo personal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {barbers.map((barber) => (
            <div
              key={barber.id}
              className="rounded-2xl bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/35 overflow-hidden transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between"
            >
              {/* Barber Image with gradient overlay */}
              <div className="relative h-64 w-full bg-[#181c26] overflow-hidden">
                <img
                  src={barber.avatar}
                  alt={barber.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#11141c] via-[#11141c]/40 to-transparent" />
                
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <div className="flex items-center gap-1 bg-[#090a0f]/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-xs font-semibold text-[#f4d171]">
                    <Star className="w-3.5 h-3.5 fill-[#f4d171]" />
                    <span>{barber.rating}</span>
                    <span className="text-neutral-400 font-normal">({barber.reviewCount})</span>
                  </div>
                  <span className="text-xs bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#f4d171] px-2.5 py-1 rounded-full font-medium">
                    {barber.experienceYears} años exp.
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-serif font-bold text-white group-hover:text-[#f4d171] transition-colors">
                    {barber.name}
                  </h3>
                  <p className="text-xs font-medium text-[#d4af37] mt-0.5 tracking-wide">
                    {barber.role}
                  </p>
                  <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
                    {barber.bio}
                  </p>

                  {/* Specialties */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {barber.specialties.map((spec, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#181c26] border border-white/[0.05] text-neutral-300"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.06]">
                  <button
                    onClick={() => onSelectBarber(barber)}
                    className="w-full py-2.5 rounded-xl bg-white/[0.05] hover:bg-[#d4af37] text-white hover:text-[#090a0f] font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 group-hover:bg-[#d4af37] group-hover:text-[#090a0f]"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Agendar con {barber.name.split(" ")[0]}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

