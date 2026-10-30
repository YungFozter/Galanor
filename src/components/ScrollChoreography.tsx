"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * S2: Linear-style Laser Scroll Progress Bar
 * Attaches to the bottom edge of the sticky header and tracks 0% -> 100% scroll progress.
 */
export function ScrollLaserBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number;

    const updateProgress = () => {
      const el = barRef.current;
      if (!el) return;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      el.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.03] overflow-hidden pointer-events-none">
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        className="h-full w-full bg-gradient-to-r from-[#b48332] via-[#f3be65] to-[#fff3d1] shadow-[0_0_12px_rgba(243,190,101,0.85)] will-change-transform"
      />
    </div>
  );
}

/**
 * S3: Awwwards / Studio Freight Kinetic Scroll-Velocity Marquee
 * Moves continuously, accelerates with scroll speed, and reverses direction when scrolling up vs down.
 */
export function KineticVelocityMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number;
    let xPos = 0;
    let lastScrollY = window.scrollY;
    let velocity = 0;
    let direction = -1; // -1 = left (scrolling down), +1 = right (scrolling up)
    const baseSpeed = 0.45;

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? -1 : 1;
        velocity = Math.min(Math.abs(delta) * 0.18, 4.5);
      }
    };

    const animate = () => {
      // Decay scroll velocity smoothly
      velocity *= 0.92;
      const currentSpeed = (baseSpeed + velocity) * direction;
      xPos += currentSpeed;

      // Wrap around between -50% and 0%
      if (xPos <= -50) {
        xPos += 50;
      } else if (xPos > 0) {
        xPos -= 50;
      }

      if (trackRef.current) {
        const skew = Math.max(Math.min(velocity * direction * 1.4, 6), -6);
        trackRef.current.style.transform = `translate3d(${xPos}%, 0, 0) skewX(${skew}deg)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const items = [
    "PRECISIÓN AL MILÍMETRO",
    "AGENDA EN TIEMPO REAL 24/7",
    "GALANOR BARBER OS",
    "EXPERIENCIA SIN FILAS",
    "ESTILO DE AUTOR",
    "PAGO TRANSPARENTE EN BS.",
  ];

  return (
    <div className="relative py-4 bg-[#08090d] border-y border-[#d4af37]/20 overflow-hidden select-none">
      {/* Side fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#08090d] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#08090d] to-transparent z-10" />

      <div
        ref={trackRef}
        className="flex w-max items-center whitespace-nowrap will-change-transform"
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center">
            {items.map((text, idx) => (
              <div key={idx} className="flex items-center">
                <span className="px-6 text-[11px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#d3c4b2]/80">
                  {text}
                </span>
                <span className="text-[#f3be65] text-xs">✦</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * S4: Bidirectional 3D Perspective Scroll Section
 * Unfolds smoothly in 3D as it enters the viewport (scrolling down or up) and folds gently as it exits.
 */
export function PerspectiveScrollSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number;

    const updateTransform = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // Center of the element relative to viewport center (-1 at bottom edge, 0 at center, +1 at top edge)
      const elementCenter = rect.top + rect.height / 2;
      const viewportCenter = vh / 2;
      const normalizedOffset = (elementCenter - viewportCenter) / (vh * 0.85);
      const clamped = Math.max(-1, Math.min(1, normalizedOffset));

      const absDist = Math.abs(clamped);
      // Only apply noticeable fold near the edges so reading in the center is 100% crisp
      const edgeFactor = Math.max(0, absDist - 0.22) / 0.78;

      const rotateX = clamped * 8.5 * edgeFactor;
      const scale = 1 - edgeFactor * 0.045;
      const translateY = clamped * 18 * edgeFactor;
      const opacity = 1 - edgeFactor * 0.32;

      el.style.transform = `perspective(1200px) translate3d(0, ${translateY.toFixed(
        1
      )}px, 0) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(2);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTransform);
    };

    updateTransform();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ transformOrigin: "center center" }}
      className={`will-change-transform transition-none ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * S2 + S5: Vertical Laser Filigree Connector Between Sections
 */
export function ScrollBeamConnector() {
  const dotRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number;

    const updateBeam = () => {
      const wrap = wrapRef.current;
      const dot = dotRef.current;
      if (!wrap || !dot) return;

      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      dot.style.transform = `translateY(${progress * 52}px)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateBeam);
    };

    updateBeam();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative h-14 flex items-center justify-center overflow-hidden pointer-events-none"
    >
      <div className="w-px h-full bg-gradient-to-b from-transparent via-[#d4af37]/40 to-transparent relative">
        <div
          ref={dotRef}
          className="absolute -left-[3px] top-0 w-[7px] h-[7px] rounded-full bg-[#f3be65] shadow-[0_0_10px_#f3be65]"
        />
      </div>
    </div>
  );
}

/**
 * S5: Floating Section Timeline Navigator (Right Margin)
 */
export function FloatingScrollTimeline() {
  const [activeSection, setActiveSection] = useState<string>("inicio");

  const sections = [
    { id: "inicio", label: "Inicio" },
    { id: "barberias", label: "Barberías" },
    { id: "experiencia", label: "Experiencia" },
    { id: "barberos", label: "Maestros" },
  ];

  useEffect(() => {
    const onScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.38;

      if (window.scrollY < 260) {
        setActiveSection("inicio");
        return;
      }

      for (const sec of ["barberos", "experiencia", "barberias"]) {
        const el = document.getElementById(sec);
        if (el && scrollPos >= el.offsetTop) {
          setActiveSection(sec);
          return;
        }
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    if (id === "inicio") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-end gap-3">
      {sections.map((s) => {
        const isActive = activeSection === s.id;
        return (
          <button
            key={s.id}
            onClick={() => scrollTo(s.id)}
            className="group flex items-center gap-2.5 cursor-pointer py-1"
            title={`Ir a ${s.label}`}
          >
            <span
              className={`text-[10px] uppercase tracking-widest font-semibold transition-all duration-300 ${
                isActive
                  ? "opacity-100 text-[#f3be65] translate-x-0"
                  : "opacity-0 group-hover:opacity-80 text-neutral-400 translate-x-2 group-hover:translate-x-0"
              }`}
            >
              {s.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? "w-2 h-6 bg-[#f3be65] shadow-[0_0_10px_rgba(243,190,101,0.7)]"
                  : "w-1.5 h-1.5 bg-white/25 group-hover:bg-[#f3be65]/60"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
