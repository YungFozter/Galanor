"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * S2: Linear-style Laser Scroll Progress Bar
 * Uses a single passive scroll listener + rAF and only mutates scaleX on the compositor thread.
 */
export function ScrollLaserBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;

    const updateProgress = () => {
      const el = barRef.current;
      if (el) {
        const scrollTop = window.scrollY;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress =
          docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
        el.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.03] overflow-hidden pointer-events-none">
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        className="h-full w-full bg-gradient-to-r from-[#b48332] via-[#f3be65] to-[#fff3d1] will-change-transform"
      />
    </div>
  );
}

/**
 * S4: Bidirectional Compositor-Driven Scroll Section
 * Uses IntersectionObserver (zero scroll-event main-thread cost) so sections animate smoothly
 * both when scrolling down and when scrolling back up at 60fps on the GPU compositor thread.
 */
export function PerspectiveScrollSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      {
        threshold: 0.12,
        rootMargin: "-40px 0px -40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        transform: inView
          ? "translate3d(0, 0px, 0) scale(1)"
          : "translate3d(0, 28px, 0) scale(0.965)",
        opacity: inView ? 1 : 0.15,
        transition:
          "transform 650ms cubic-bezier(0.23, 1, 0.32, 1), opacity 650ms cubic-bezier(0.23, 1, 0.32, 1)",
      }}
      className={`will-change-[transform,opacity] ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * S2: Vertical Luminous Filigree Connector Between Sections (Pure CSS animation, 0 JS scroll cost)
 */
export function ScrollBeamConnector() {
  return (
    <div className="relative h-14 flex items-center justify-center overflow-hidden pointer-events-none">
      <div className="w-px h-full bg-gradient-to-b from-transparent via-[#d4af37]/40 to-transparent relative">
        <div className="animate-beam-drop absolute -left-[2.5px] top-0 w-[6px] h-[6px] rounded-full bg-[#f3be65]" />
      </div>
    </div>
  );
}

/**
 * S5: Floating Section Timeline Navigator (Right Margin)
 * Uses IntersectionObserver instead of offsetTop so it is 100% accurate and zero-cost on scroll.
 */
export function FloatingScrollTimeline() {
  const [activeSection, setActiveSection] = useState<string>("inicio");

  const sections = [
    { id: "inicio", label: "Inicio" },
    { id: "barberias", label: "Barberías" },
    { id: "experiencia", label: "Experiencia" },
    { id: "funcionalidades", label: "Sistema" },
  ];

  useEffect(() => {
    const ids = ["inicio", "barberias", "experiencia", "funcionalidades"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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
                  ? "w-2 h-6 bg-[#f3be65]"
                  : "w-1.5 h-1.5 bg-white/25 group-hover:bg-[#f3be65]/60"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
