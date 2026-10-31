"use client";

import React, { useEffect, useState, useRef, useTransition, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

interface LoaderState {
  isLoading: boolean;
  isFinishing: boolean;
  showCapsule: boolean;
  message: string;
}

/**
 * Global Page Loader Component
 * Combines:
 * 1. Multi-Phase Kinetic Laser Bar (Center genesis -> Wing sliders -> Expansion -> Fusion)
 * 2. Raycast Dynamic Island Capsule (Thresholded at 280ms to avoid flash of loading)
 */
function LoaderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, setState] = useState<LoaderState>({
    isLoading: false,
    isFinishing: false,
    showCapsule: false,
    message: "Cargando Galanor BarberOS...",
  });

  const thresholdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const finishTimerRef = useRef<NodeJS.Timeout | null>(null);
  const prevRouteRef = useRef<string>("");

  // Start loader
  const startLoading = (customMessage?: string) => {
    // Clear any pending finish timer
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }

    setState((prev) => {
      const isAlreadyLoading = prev.isLoading;
      return {
        isLoading: true,
        isFinishing: false,
        showCapsule: isAlreadyLoading ? prev.showCapsule : false,
        message: customMessage || "Cargando Galanor BarberOS...",
      };
    });

    // Threshold timer: only start countdown if capsule isn't already visible
    if (!state.showCapsule) {
      if (thresholdTimerRef.current) clearTimeout(thresholdTimerRef.current);
      thresholdTimerRef.current = setTimeout(() => {
        setState((prev) => (prev.isLoading ? { ...prev, showCapsule: true } : prev));
      }, 280);
    }
  };

  // Complete / stop loader
  const stopLoading = () => {
    if (thresholdTimerRef.current) {
      clearTimeout(thresholdTimerRef.current);
      thresholdTimerRef.current = null;
    }

    setState((prev) => {
      if (!prev.isLoading) return prev;
      return {
        ...prev,
        isFinishing: true,
      };
    });

    // Wait for the completion sweep animation before unmounting
    finishTimerRef.current = setTimeout(() => {
      setState({
        isLoading: false,
        isFinishing: false,
        showCapsule: false,
        message: "Cargando Galanor BarberOS...",
      });
    }, 350);
  };

  // Listen to Next.js route transitions
  useEffect(() => {
    const currentRoute = `${pathname}?${searchParams.toString()}`;
    if (prevRouteRef.current && prevRouteRef.current !== currentRoute) {
      // Route changed: complete any ongoing loading
      stopLoading();
    }
    prevRouteRef.current = currentRoute;
  }, [pathname, searchParams]);

  // Listen to custom global loading events (allows any async action to trigger it)
  useEffect(() => {
    const handleStart = (e: Event) => {
      const customEvent = e as CustomEvent<{ message?: string }>;
      startLoading(customEvent.detail?.message);
    };

    const handleStop = () => {
      stopLoading();
    };

    window.addEventListener("galanor:loading:start", handleStart);
    window.addEventListener("galanor:loading:stop", handleStop);

    return () => {
      window.removeEventListener("galanor:loading:start", handleStart);
      window.removeEventListener("galanor:loading:stop", handleStop);
      if (thresholdTimerRef.current) clearTimeout(thresholdTimerRef.current);
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    };
  }, []);

  if (!state.isLoading && !state.isFinishing) {
    return null;
  }

  return (
    <>
      {/* =========================================================================
          1. KINETIC MULTI-PHASE LASER BAR (Top Viewport Border)
          Choreography:
          - Center: Micro-line emerges & pulses
          - Left & Right: Slide in from outer screen boundaries
          - Center & Wings expand and fuse into unbroken 100% neon beam
          ========================================================================= */}
      <div
        className={`fixed top-0 left-0 right-0 h-[2.5px] z-[9999] pointer-events-none overflow-hidden transition-opacity duration-300 ${
          state.isFinishing ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* Full width background baseline */}
        <div className="absolute inset-0 bg-white/[0.04]" />

        {/* Full-width Fusion Layer (illuminates when lines converge) */}
        <div
          className={`absolute inset-0 bg-gradient-to-r from-[#d4a24c] via-[#f3be65] to-[#fff3d1] shadow-[0_0_16px_#f3be65] ${
            state.isFinishing ? "opacity-100 scale-x-100" : "animate-laser-glow"
          }`}
          style={{ transformOrigin: "center" }}
        />

        {/* Segment 1: Center Genesis Line */}
        <div
          className={`absolute top-0 left-1/2 w-[18%] h-full bg-gradient-to-r from-transparent via-[#fff3d1] to-transparent shadow-[0_0_12px_#f3be65] ${
            state.isFinishing ? "hidden" : "animate-laser-center"
          }`}
        />

        {/* Segment 2: Left Wing Inward Slider */}
        <div
          className={`absolute top-0 left-0 w-[20%] h-full bg-gradient-to-r from-[#f3be65] via-[#d4a24c] to-transparent shadow-[0_0_10px_#d4a24c] ${
            state.isFinishing ? "hidden" : "animate-laser-left"
          }`}
        />

        {/* Segment 3: Right Wing Inward Slider */}
        <div
          className={`absolute top-0 right-0 w-[20%] h-full bg-gradient-to-l from-[#f3be65] via-[#d4a24c] to-transparent shadow-[0_0_10px_#d4a24c] ${
            state.isFinishing ? "hidden" : "animate-laser-right"
          }`}
        />

        {/* Finishing Surge (100% full-width gold bloom) */}
        {state.isFinishing && (
          <div className="absolute inset-0 bg-gradient-to-r from-[#f3be65] via-[#fff3d1] to-[#f3be65] shadow-[0_0_20px_#f3be65]" />
        )}
      </div>

      {/* =========================================================================
          2. 85-90% BLURRED BACKDROP & MATHEMATICALLY CENTERED SPLASH
          ========================================================================= */}
      {state.showCapsule && (
        <div
          className={`fixed inset-0 z-[9998] flex items-center justify-center p-4 pointer-events-none select-none transition-opacity duration-300 ${
            state.isFinishing ? "opacity-0" : "opacity-100"
          }`}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100vw",
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* 85-90% Blur & Dark Dimming Backdrop Layer */}
          <div
            className="absolute inset-0 bg-[#090a0f]/88 transition-opacity duration-300"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              height: "100%",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          />

          {/* Centered Splash Card */}
          <div
            className={`relative z-10 ${
              state.isFinishing ? "animate-splash-exit" : "animate-splash-enter"
            }`}
            style={{
              margin: "0 auto",
            }}
          >
            <div className="relative overflow-hidden flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 px-6 py-4.5 sm:px-8 sm:py-5 rounded-2xl bg-[#14151a]/95 border border-[#f3be65]/40 shadow-[0_24px_70px_rgba(0,0,0,0.95)] backdrop-blur-2xl text-center sm:text-left">
              {/* Top Specular Hairline */}
              <div className="pointer-events-none absolute top-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-[#f3be65]/70 to-transparent" />

              {/* Barber Scissors Icon with Halo Ring */}
              <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-[#0e0e10] border border-[#d4a24c]/40 shrink-0 shadow-lg shadow-[#d4a24c]/15">
                <span className="material-symbols-outlined text-[#f3be65] text-[20px] animate-scissors-pulse">
                  content_cut
                </span>
                <span className="animate-ping absolute inset-0 rounded-xl bg-[#f3be65]/20 pointer-events-none" />
              </div>

              {/* Text content & Live pulse indicator */}
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-[#d4af37] font-mono font-bold">
                    BarberOS
                  </span>
                  <span className="flex h-1.5 w-1.5 relative shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f3be65] opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#f3be65]" />
                  </span>
                </div>
                <p className="text-sm font-semibold text-white tracking-tight mt-0.5 whitespace-nowrap">
                  {state.message}
                </p>
              </div>

              {/* Subtle Diagonal Shine Sweep */}
              <span className="animate-shine-sweep pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Public Dispatcher Helpers to trigger the loading state from anywhere in the codebase:
 * E.g., `startGlobalLoader("Procesando pago en Bs...")`
 *       `stopGlobalLoader()`
 */
export function startGlobalLoader(message?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("galanor:loading:start", { detail: { message } })
    );
  }
}

export function stopGlobalLoader() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("galanor:loading:stop"));
  }
}

/**
 * Wrapped in Suspense because it uses useSearchParams
 */
export function GlobalPageLoader() {
  return (
    <Suspense fallback={null}>
      <LoaderContent />
    </Suspense>
  );
}

