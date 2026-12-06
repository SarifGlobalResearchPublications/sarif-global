"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

const LOADER_DURATION_MS = 1200;
const FADE_OUT_MS = 220;

/**
 * Full-viewport page transition loader displayed for 1.2 seconds on route changes
 * (skipped on initial page load). Positioned at z-30 so sticky Header (z-50)
 * and Footer (z-40) remain visible and interactive above the blurred backdrop.
 */
export function PageTransitionLoader() {
  const pathname = usePathname();
  const previousPathnameRef = useRef<string | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    if (previousPathnameRef.current === null) {
      previousPathnameRef.current = pathname;
      return;
    }

    if (previousPathnameRef.current === pathname) {
      return;
    }

    previousPathnameRef.current = pathname;

    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }

    const startTimer = window.setTimeout(() => {
      setIsFadingOut(false);
      setIsVisible(true);
    }, 0);

    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(true);
    }, LOADER_DURATION_MS - FADE_OUT_MS);

    hideTimerRef.current = window.setTimeout(() => {
      setIsVisible(false);
      setIsFadingOut(false);
    }, LOADER_DURATION_MS);

    return () => {
      window.clearTimeout(startTimer);
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [pathname]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!isFadingOut}
      className={cn(
        "fixed inset-0 z-30 flex items-center justify-center overflow-hidden bg-ivory/75 backdrop-blur-md transition-opacity duration-200",
        isFadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      <span className="sr-only">Loading page...</span>

      <div className="sarif-loader-enter relative flex flex-col items-center justify-center">
        {/* Modern Circular Conic-Gradient Ring + Centered Emblem */}
        <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28 md:h-32 md:w-32">
          {/* Subtle Breathing Outer Glow */}
          <div
            aria-hidden="true"
            className="sarif-loader-pulse absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(198,160,82,0.28)_0%,rgba(8,36,61,0.06)_55%,transparent_72%)] blur-md"
          />

          {/* Subtle Base Circular Track */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[3.5px] border-navy/10"
          />

          {/* Silky Conic-Gradient Rotating Comet Ring */}
          <div
            aria-hidden="true"
            className="sarif-loader-conic absolute inset-0 rounded-full drop-shadow-[0_0_10px_rgba(198,160,82,0.35)]"
          />

          {/* Centered Frosted Emblem Medallion (1:1 Logo Proportions) */}
          <div className="relative flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full border border-gold/30 bg-white/95 p-2 shadow-[0_14px_36px_-10px_rgba(8,36,61,0.25)] backdrop-blur-xl sm:h-[5rem] sm:w-[5rem] sm:p-2.5 md:h-[5.75rem] md:w-[5.75rem]">
            <Image
              src="/images/logo/sarif_logo.png"
              alt={`${siteConfig.shortName} logo`}
              width={80}
              height={80}
              priority
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Sleek 1.2s Progress Bar + Brand Wordmark */}
        <div className="mt-4 flex flex-col items-center gap-1.5">
          <div
            aria-hidden="true"
            className="h-1 w-24 overflow-hidden rounded-full bg-navy/10 sm:w-28"
          >
            <div className="sarif-loader-bar h-full w-full rounded-full bg-gradient-to-r from-navy via-gold to-gold-light" />
          </div>
          <span className="font-body text-[10px] font-semibold uppercase tracking-[0.28em] text-navy/75 sm:text-[11px]">
            {siteConfig.shortName}
          </span>
        </div>
      </div>
    </div>
  );
}
