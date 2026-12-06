"use client";

import { useEffect, useRef } from "react";
import { ActivitiesCollage } from "@/components/common/ActivitiesCollage";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Academic Activities section featuring editorial left-column typography
 * and a layered, tilted three-photo paper collage with gold paperclip and GSAP choreography.
 */
export function ActivitiesSection() {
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
            start: "top 88%",
            once: true,
          },
        });

        tl.from("[data-activities-text]", {
          y: 24,
          opacity: 0,
          duration: 0.68,
          stagger: 0.1,
          clearProps: "transform,opacity",
        })
          .from(
            "[data-activities-paper]",
            {
              scale: 0.95,
              opacity: 0,
              duration: 0.75,
              clearProps: "transform,opacity",
            },
            0.12
          )
          .from(
            "[data-activities-card]",
            {
              y: 34,
              opacity: 0,
              scale: 0.96,
              duration: 0.78,
              stagger: 0.12,
              clearProps: "transform,opacity",
            },
            0.2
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
      id="activities"
      aria-labelledby="academic-activities-heading"
      className="relative scroll-mt-20 overflow-hidden bg-ivory py-8 sm:py-10 lg:scroll-mt-[5.25rem] sm:mt-[-50px]"
    >
      {/* Subtle Bottom-Left Decorative Curve */}
      {/* <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 z-0 w-full max-w-xl opacity-75"
      >
        <svg
          viewBox="0 0 600 110"
          preserveAspectRatio="none"
          className="block h-12 w-full sm:h-16 lg:h-20"
        >
          <path
            d="M0,18 C145,24 295,62 475,110 L0,110 Z"
            fill="#EAE6DF"
          />
        </svg>
      </div> */}

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 md:gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Left Column: Eyebrow, Heading & Description */}
          <div className="text-center lg:col-span-5 lg:text-left">
            {/* Eyebrow + Fading Champagne Gold Line */}
            <div
              data-activities-text
              className="flex items-center justify-center gap-3 sm:gap-4 lg:justify-start"
            >
              <span
                aria-hidden="true"
                className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent lg:hidden"
              />
              <span className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold sm:text-[13px]">
                ACADEMIC ACTIVITIES
              </span>
              <span
                aria-hidden="true"
                className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-24"
              />
            </div>

            {/* Section Heading */}
            <h2
              id="academic-activities-heading"
              data-activities-text
              className="mt-3 font-heading text-[1.6rem] font-semibold leading-[1.14] tracking-[-0.015em] text-navy sm:mt-5 sm:text-[2.45rem] lg:text-[2.75rem] xl:text-[3rem]"
            >
              Learning, Collaboration &amp;
              <br />
              Knowledge Sharing
            </h2>

            {/* Description Copy */}
            <p
              data-activities-text
              className="mx-auto mt-4 max-w-md font-body text-sm leading-[1.7] text-charcoal/90 sm:mt-6 sm:text-base lg:mx-0 lg:text-[1.0625rem]"
            >
              Expert-led programmes that bring together researchers,
              academicians, students and industry experts.
            </p>
          </div>

          {/* Right Column: Layered 3-Photo Editorial Collage */}
          <div className="lg:col-span-7">
            <ActivitiesCollage />
          </div>
        </div>
      </div>
    </section>
  );
}
