"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { GraduationCap } from "lucide-react";
import { MENTORS_EXECUTIVE_TEAM } from "@/data/leadership";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Compact, modern Our Mentors & Executive Team section featuring horizontal
 * profile cards with portraits, gold role badges, centered 7th card, and GSAP reveal.
 */
export function MentorsTeamSection() {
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

        tl.from("[data-mentors-header]", {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-mentor-card]",
          {
            y: 22,
            opacity: 0,
            duration: 0.62,
            stagger: 0.06,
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
      id="mentors-team"
      aria-labelledby="mentors-team-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-12 lg:scroll-mt-[5.25rem] lg:py-14"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Compact Centered Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div
            data-mentors-header
            className="flex items-center justify-center gap-3 sm:gap-5"
          >
            <span
              aria-hidden="true"
              className="hidden h-px w-12 bg-gradient-to-l from-gold via-gold/60 to-transparent sm:block sm:w-20"
            />
            <h2
              id="mentors-team-heading"
              className="font-heading text-[1.55rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.25rem] lg:text-[2.5rem]"
            >
              Our Mentors &amp; Executive Team
            </h2>
            <span
              aria-hidden="true"
              className="hidden h-px w-12 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:block sm:w-20"
            />
          </div>

          <p
            data-mentors-header
            className="mt-2 font-body text-sm leading-relaxed text-charcoal/85 sm:text-[15px]"
          >
            A distinguished team of academicians, researchers and professionals
            guiding SARIF&apos;s academic and research initiatives.
          </p>
        </div>

        {/* Compact Horizontal Profile Cards Grid (3+3+1 on Desktop) */}
        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-4">
          {MENTORS_EXECUTIVE_TEAM.map((member, index) => {
            const isLastCentered = index === MENTORS_EXECUTIVE_TEAM.length - 1;

            return (
              <article
                key={member.id}
                data-mentor-card
                className={cn(
                  "group relative flex items-center gap-4 overflow-hidden rounded-xl border border-soft-grey bg-white p-3.5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover sm:gap-4 sm:p-4",
                  isLastCentered &&
                    "sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[calc(50%-0.5rem)] lg:col-span-1 lg:col-start-2 lg:max-w-none"
                )}
              >
                {/* Subtle Left Gold Accent Bar on Hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-gold transition-transform duration-300 group-hover:scale-y-100"
                />

                {/* Responsive 6:7 Portrait Thumbnail (matches 900x1050 assets) */}
                <div className="relative aspect-[6/7] w-20 shrink-0 overflow-hidden rounded-lg border border-soft-grey/80 bg-white sm:w-28 lg:w-[7.5rem]">
                  {member.imageSrc ? (
                    <Image
                      src={member.imageSrc}
                      alt={member.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 120px, (min-width: 640px) 112px, 80px"
                      className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-navy to-navy-dark text-ivory">
                      <span className="font-heading text-lg font-semibold tracking-wide text-gold-light sm:text-xl">
                        {member.initials}
                      </span>
                      <GraduationCap
                        className="mt-1.5 h-4 w-4 text-gold/80"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                </div>

                {/* Compact Right Content */}
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading text-base font-bold leading-snug text-navy sm:text-[1.075rem]">
                    {member.name}
                  </h3>

                  <span className="mt-1.5 inline-flex max-w-full items-center rounded bg-gradient-to-r from-gold to-gold-light px-2.5 py-0.5 text-left font-body text-[11px] font-semibold leading-snug tracking-wide text-navy-dark shadow-sm">
                    {member.role}
                  </span>

                  <p className="mt-2 font-body text-xs leading-[1.55] text-charcoal/85 sm:text-[13px]">
                    {member.bio}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
