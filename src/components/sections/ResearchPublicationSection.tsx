"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { BookOpenCheck, CheckCircle2, Info, ShieldCheck } from "lucide-react";
import {
  PUBLICATION_PREPAREDNESS,
  RESEARCH_INTEGRITY,
  RESEARCH_PLANNING_POINTS,
} from "@/data/services";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Detailed Research & Publication Support section covering Research Planning &
 * Scientific Writing, Publication Preparedness, and Research Integrity.
 */
export function ResearchPublicationSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-rp-reveal]", {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });

        gsap.from("[data-rp-card]", {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.14,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-rp-cards]",
            start: "top 88%",
            once: true,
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
      id="research-support"
      aria-labelledby="research-support-heading"
      className="relative scroll-mt-20 bg-ivory py-8 sm:py-10 lg:scroll-mt-[5.25rem] lg:py-12"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Top Split: Scientific Writing Photo + Research Planning Checklist */}
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Photo Card */}
          <div className="lg:col-span-6" data-rp-reveal>
            <div className="group relative aspect-[16/11] w-full overflow-hidden rounded-[5px] border border-soft-grey bg-white shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:aspect-[16/10]">
              <Image
                src="/images/about/Scientific_Writing.png"
                alt="Research manuscript draft, open scientific article, and editorial checklist"
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Right Checklist Content */}
          <div
            id="scientific-writing"
            className="scroll-mt-24 lg:col-span-6 lg:pl-2"
          >
            <div
              data-rp-reveal
              className="flex items-center justify-center gap-3 sm:gap-3.5 lg:justify-start"
            >
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-gold via-gold/60 to-transparent lg:hidden"
              />
              <span className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold sm:text-[13px]">
                RESEARCH &amp; PUBLICATION SUPPORT
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20"
              />
            </div>

            <h2
              id="research-support-heading"
              data-rp-reveal
              className="mt-3 text-center font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-4 sm:text-[2.35rem] lg:text-left lg:text-[2.65rem]"
            >
              Research Planning &amp; Scientific Writing
            </h2>

            <p
              data-rp-reveal
              className="mt-2.5 text-center font-body text-sm leading-relaxed text-charcoal/85 sm:mt-3 sm:text-base lg:text-left"
            >
              From research question to publication-ready scholarship.
            </p>

            <ul className="mt-4 space-y-2 text-left">
              {RESEARCH_PLANNING_POINTS.map((point) => (
                <li
                  key={point}
                  data-rp-reveal
                  className="flex items-start gap-3 font-body text-sm leading-[1.6] text-charcoal/90 sm:text-[15px]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Dual Editorial Cards: Publication Preparedness & Research Integrity */}
        <div
          id="publication-integrity"
          data-rp-cards
          className="mt-8 grid scroll-mt-24 grid-cols-1 gap-5 md:grid-cols-2 lg:mt-10 lg:gap-6"
        >
          {/* Card 1: Publication Preparedness */}
          <article
            data-rp-card
            className="flex flex-col justify-between rounded-[5px] border border-soft-grey bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:p-6"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-gold/40 bg-ivory text-gold">
                <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
              </div>

              <h3 className="mt-4 font-heading text-2xl font-semibold text-navy sm:text-[1.65rem]">
                {PUBLICATION_PREPAREDNESS.title}
              </h3>

              <p className="mt-3 font-body text-[15px] leading-[1.7] text-charcoal/90 sm:text-base">
                {PUBLICATION_PREPAREDNESS.description}
              </p>
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-[5px] border border-gold/35 bg-ivory p-4 text-xs leading-relaxed text-charcoal/85 sm:text-[13px]">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                aria-hidden="true"
              />
              <span>{PUBLICATION_PREPAREDNESS.note}</span>
            </div>
          </article>

          {/* Card 2: Research Integrity */}
          <article
            data-rp-card
            className="flex flex-col justify-between rounded-[5px] border border-navy-dark bg-navy-dark p-5 text-ivory shadow-elevated sm:p-6"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-gold/40 bg-white/5 text-gold-light">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>

              <h3 className="mt-4 font-heading text-2xl font-semibold text-white sm:text-[1.65rem]">
                {RESEARCH_INTEGRITY.title}
              </h3>

              <p className="mt-3 font-body text-[15px] leading-[1.7] text-ivory/85 sm:text-base">
                {RESEARCH_INTEGRITY.description}
              </p>
            </div>

            <ul className="mt-6 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-2">
              {RESEARCH_INTEGRITY.pillars.map((pillar) => (
                <li
                  key={pillar}
                  className="flex items-start gap-2 font-body text-xs leading-snug text-ivory/90 sm:text-[13px]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-light"
                    aria-hidden="true"
                  />
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
