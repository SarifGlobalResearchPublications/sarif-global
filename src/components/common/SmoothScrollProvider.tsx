"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { ensureGsapRegistered, gsap, ScrollTrigger } from "@/lib/gsap";

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Provides site-wide buttery smooth scrolling via Lenis synchronized with GSAP's ticker
 * and ScrollTrigger, plus smooth offset anchor navigation for the sticky header.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!window.location.hash) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
      }
      ScrollTrigger.refresh();
    }, 60);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    ensureGsapRegistered();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    const handleScrollUpdate = () => {
      ScrollTrigger.update();
    };

    lenis.on("scroll", handleScrollUpdate);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refreshTriggers = () => {
      ScrollTrigger.refresh();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(refreshTriggers).catch(() => {});
    }
    window.addEventListener("load", refreshTriggers);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>(
        'a[href^="#"], a[href^="/#"]'
      );
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;

      const hash = rawHref.startsWith("/#") ? rawHref.slice(1) : rawHref;
      if (hash === "#" || !hash.startsWith("#")) return;

      const destination = document.querySelector<HTMLElement>(hash);
      if (!destination) return;

      event.preventDefault();
      const headerHeight = window.innerWidth >= 1024 ? 84 : 76;

      lenis.scrollTo(destination, {
        offset: -headerHeight,
        duration: 1.1,
      });

      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }
    };

    document.addEventListener("click", handleAnchorClick);

    const initialTimer = window.setTimeout(refreshTriggers, 150);

    return () => {
      window.clearTimeout(initialTimer);
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("load", refreshTriggers);
      gsap.ticker.remove(tick);
      lenis.off("scroll", handleScrollUpdate);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}
