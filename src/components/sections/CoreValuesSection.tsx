"use client";

import { useEffect, useRef } from "react";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import { cn } from "@/lib/cn";

interface CoreValueItem {
  readonly title: string;
  readonly description: string;
}

const CORE_VALUES: readonly CoreValueItem[] = [
  {
    title: "Integrity",
    description: "Upholding ethical and responsible research.",
  },
  {
    title: "Collaboration",
    description: "Building meaningful academic partnerships.",
  },
  {
    title: "Innovation",
    description: "Encouraging new ideas and research-driven solutions.",
  },
  {
    title: "Excellence",
    description: "Promoting high-quality, impactful scholarship.",
  },
  {
    title: "Inclusivity",
    description: "Creating opportunities for diverse academic voices.",
  },
] as const;

/**
 * Our Core Values section featuring centered symmetrical gold hairlines,
 * five 5px-rounded editorial cards, responsive bento/5-column grid, and GSAP stagger reveal.
 */
export function CoreValuesSection() {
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

        tl.from("[data-values-header]", {
          y: 20,
          opacity: 0,
          duration: 0.65,
          clearProps: "transform,opacity",
        }).from(
          "[data-value-card]",
          {
            y: 26,
            opacity: 0,
            duration: 0.68,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.14
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="core-values"
      aria-labelledby="core-values-heading"
      className="relative scroll-mt-20 bg-ivory py-12 sm:py-16 lg:scroll-mt-[5.25rem] lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Header with Symmetrical Gold Hairlines */}
        <div
          data-values-header
          className="flex items-center justify-center gap-4 sm:gap-6"
        >
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent sm:w-20 md:w-28"
          />
          <h2
            id="core-values-heading"
            className="text-center font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.45rem] lg:text-[2.75rem]"
          >
            Our Core Values
          </h2>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20 md:w-28"
          />
        </div>

        {/* 5 Core Values Cards */}
        <div className="mt-9 grid grid-cols-1 gap-4 sm:mt-11 sm:grid-cols-6 sm:gap-5 lg:mt-12 lg:grid-cols-5 lg:gap-5 xl:gap-6">
          {CORE_VALUES.map((item, index) => (
            <article
              key={item.title}
              data-value-card
              className={cn(
                "group relative flex flex-col items-center justify-center overflow-hidden rounded-[5px] border border-gold/45 bg-[#FDFBF7] px-5 py-7 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:bg-white hover:shadow-card-hover sm:px-5 sm:py-8 lg:col-span-1 xl:px-6 xl:py-9",
                index < 2 ? "sm:col-span-3" : "sm:col-span-2"
              )}
            >
              {/* Subtle Top Gold Hover Accent */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] origin-center scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100"
              />

              <h3 className="font-heading text-xl font-bold tracking-tight text-navy transition-colors duration-200 group-hover:text-navy-dark sm:text-[1.35rem]">
                {item.title}
              </h3>

              <p className="mt-2.5 max-w-[15rem] font-body text-sm leading-[1.65] text-charcoal/85 sm:text-[15px]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
