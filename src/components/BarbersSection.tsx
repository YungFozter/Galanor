"use client";

import React from "react";
import { Barber } from "@/types/barbershop";
import { Star, Award, Calendar, ChevronRight } from "lucide-react";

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
              className="rounded-2xl bg-[#11141c] border border-white/[0.08] hover:border-[#d4af37]/45 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/60 group flex flex-col justify-between"
            >
              {/* 5A: Cinematic Portrait with Grayscale-to-Color & Smooth Zoom */}
              <div className="relative h-64 w-full bg-[#181c26] overflow-hidden">
                <img
                  src={barber.avatar}
                  alt={barber.name}
                  className="w-full h-full object-cover object-center grayscale-[45%] contrast-[1.06] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#11141c] via-[#11141c]/35 to-transparent" />

                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <div className="flex items-center gap-1 bg-[#090a0f]/85 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-xs font-semibold text-[#f4d171]">
                    <Star className="w-3.5 h-3.5 fill-[#f4d171]" />
                    <span>{barber.rating}</span>
                    <span className="text-neutral-400 font-normal">
                      ({barber.reviewCount})
                    </span>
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

                  {/* 5A: Staggered Specialty Tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {barber.specialties.map((spec, i) => (
                      <span
                        key={i}
                        style={{ transitionDelay: `${i * 55}ms` }}
                        className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#181c26] border border-white/[0.06] text-neutral-300 group-hover:border-[#d4af37]/45 group-hover:text-[#f4d171] group-hover:-translate-y-0.5 transition-all duration-300"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.06]">
                  <button
                    onClick={() => onSelectBarber(barber)}
                    className="w-full py-2.5 rounded-xl bg-white/[0.05] group-hover:bg-[#d4af37] text-white group-hover:text-[#090a0f] font-semibold text-xs sm:text-sm active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Agendar con {barber.name.split(" ")[0]}</span>
                    <ChevronRight className="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 group-hover:translate-x-0.5 transition-all duration-200" />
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
