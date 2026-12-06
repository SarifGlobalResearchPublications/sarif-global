"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { ActivitiesCollage } from "@/components/common/ActivitiesCollage";
import { PROGRAMME_OUTCOMES } from "@/data/activities";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Programme Impact / Outcomes That Matter section pairing the reusable
 * three-photo paper collage on the left with five impact outcomes on the right.
 */
export function OutcomesSection() {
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

        tl.from("[data-activities-paper]", {
          scale: 0.95,
          opacity: 0,
          duration: 0.72,
          clearProps: "transform,opacity",
        })
          .from(
            "[data-activities-card]",
            {
              y: 30,
              opacity: 0,
              scale: 0.96,
              duration: 0.75,
              stagger: 0.12,
              clearProps: "transform,opacity",
            },
            0.12
          )
          .from(
            "[data-outcomes-text]",
            {
              y: 22,
              opacity: 0,
              duration: 0.65,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            0.1
          );

        gsap.to("[data-activities-float-a]", {
          y: -10,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });

        gsap.to("[data-activities-float-b]", {
          y: 10,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="outcomes"
      aria-labelledby="outcomes-heading"
      className="relative scroll-mt-20 overflow-hidden bg-ivory py-8 sm:py-10 lg:scroll-mt-[5.25rem]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 md:gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left Column: Shared 3-Photo Paper Collage */}
          <div className="lg:col-span-6">
            <ActivitiesCollage />
          </div>

          {/* Right Column: Programme Impact & Outcomes */}
          <div className="lg:col-span-6 lg:pl-4">
            <div
              data-outcomes-text
              className="flex items-center justify-center gap-3 sm:gap-3.5 lg:justify-start"
            >
              <span aria-hidden="true" className="h-[2px] w-7 bg-gold sm:w-8" />
              <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]">
                PROGRAMME IMPACT
              </span>
              <span
                aria-hidden="true"
                className="h-[2px] w-7 bg-gold lg:hidden"
              />
            </div>

            <h2
              id="outcomes-heading"
              data-outcomes-text
              className="mt-3 text-center font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-4 sm:text-[2.45rem] lg:text-left lg:text-[2.75rem]"
            >
              Outcomes That Matter
            </h2>

            <ul className="mt-5 space-y-3 text-left sm:mt-6 sm:space-y-4">
              {PROGRAMME_OUTCOMES.map((outcome) => (
                <li
                  key={outcome}
                  data-outcomes-text
                  className="flex items-start gap-3.5 font-body text-[15px] leading-[1.6] text-charcoal/90 sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-gradient-to-br from-gold to-gold-light text-navy-dark shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                  </span>
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
