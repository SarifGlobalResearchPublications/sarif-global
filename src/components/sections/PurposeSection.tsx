"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Our Purpose section showcasing SARIF's Vision and Mission over the sunrise
 * mountain backdrop with top/bottom ivory waves, gold divider, and GSAP scroll choreography.
 */
export function PurposeSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out", force3D: true },
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });

        tl.from("[data-purpose-eyebrow]", {
          y: 18,
          opacity: 0,
          duration: 0.6,
          clearProps: "transform,opacity",
        })
          .from(
            "[data-purpose-col]",
            {
              y: 26,
              opacity: 0,
              duration: 0.72,
              stagger: 0.14,
              clearProps: "transform,opacity",
            },
            0.12
          )
          .from(
            "[data-purpose-divider]",
            {
              scaleY: 0,
              transformOrigin: "top center",
              duration: 0.65,
              clearProps: "transform",
            },
            0.2
          );

        gsap.fromTo(
          "[data-purpose-bg]",
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="purpose"
      aria-labelledby="our-purpose-eyebrow"
      className="relative isolate scroll-mt-20 overflow-hidden bg-ivory lg:scroll-mt-[5.25rem]"
    >
      {/* Full-Bleed Sunrise Mountain Backdrop */}
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <div
          data-purpose-bg
          className="relative -top-[5%] h-[110%] w-full will-change-transform"
        >
          <Image
            src="/images/our_purpose.png"
            alt="Snow-capped mountain peaks glowing at sunrise under a clear pastel sky"
            fill
            sizes="100vw"
            className="object-cover object-bottom"
          />
        </div>
      </div>

      {/* Soft Upper Atmospheric Veil for Crisp Text Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ivory/85 via-ivory/45 via-55% to-transparent"
      />

      {/* Top Organic Ivory Wave Transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px left-0 right-0 z-10 w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-16 md:h-20 lg:h-24"
        >
          <path
            d="M0,0 L1440,0 L1440,42 C1160,12 910,32 620,66 C340,98 140,76 0,28 Z"
            fill="#F8F5EF"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pb-32 pt-14 sm:px-6 sm:pb-44 sm:pt-24 lg:px-10 lg:pb-30 lg:pt-32">
        {/* Eyebrow + Fading Champagne Gold Line */}
        <div
          data-purpose-eyebrow
          className="flex items-center justify-center gap-3 sm:gap-4 md:justify-start"
        >
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent md:hidden"
          />
          <span
            id="our-purpose-eyebrow"
            className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]"
          >
            OUR PURPOSE
          </span>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-24"
          />
        </div>

        {/* Vision & Mission Split Grid */}
        <div className="mt-6 grid grid-cols-1 items-start gap-7 text-center sm:mt-9 md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-10 md:text-left lg:gap-14 xl:gap-20">
          {/* Left Column: Our Vision */}
          <div data-purpose-col className="md:pl-4 lg:pl-10">
            <h2 className="font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.25rem] lg:text-[2.5rem]">
              Our Vision
            </h2>
            <p className="mx-auto mt-3 max-w-md font-body text-sm leading-[1.7] text-charcoal/90 sm:mt-4 sm:text-base md:mx-0 lg:text-[1.0625rem]">
              To build a credible, collaborative and multidisciplinary academic
              ecosystem that nurtures quality research, innovation and
              scholarly impact.
            </p>
          </div>

          {/* Mobile Horizontal Divider */}
          <div
            aria-hidden="true"
            className="mx-auto h-px w-20 bg-gradient-to-r from-transparent via-gold to-transparent md:hidden"
          />

          {/* Desktop Vertical Champagne Gold Divider */}
          <div
            data-purpose-divider
            aria-hidden="true"
            className="hidden h-36 w-px bg-gradient-to-b from-gold/25 via-gold to-gold/25 md:block lg:h-40"
          />

          {/* Right Column: Our Mission */}
          <div data-purpose-col className="md:pr-4 lg:pr-8">
            <h2 className="font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.25rem] lg:text-[2.5rem]">
              Our Mission
            </h2>
            <p className="mx-auto mt-3 max-w-md font-body text-sm leading-[1.7] text-charcoal/90 sm:mt-4 sm:text-base md:mx-0 lg:text-[1.0625rem]">
              To provide structured academic support, research guidance,
              innovation and IP awareness, and data-analytics capability through
              expert-led, ethical and inclusive programmes.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Organic Ivory Wave Transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 right-0 z-10 w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-12 w-full sm:h-16 md:h-20 lg:h-24"
        >
          <path
            d="M0,48 C290,94 560,104 860,72 C1120,44 1300,20 1440,34 L1440,120 L0,120 Z"
            fill="#F8F5EF"
          />
        </svg>
      </div>
    </section>
  );
}
