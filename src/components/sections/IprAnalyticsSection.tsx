"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { BarChart3, CheckCircle2, Info, Lightbulb } from "lucide-react";
import {
  COLLABORATION_SUPPORT,
  DATA_ANALYTICS_SUPPORT,
  IPR_SUPPORT,
} from "@/data/services";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Detailed IPR, Innovation, Data Analytics & Academic Collaboration section
 * presenting structured service capabilities and statutory guidance notes.
 */
export function IprAnalyticsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-ipr-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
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

        gsap.from("[data-ipr-card]", {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.14,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-ipr-grid]",
            start: "top 88%",
            once: true,
          },
        });

        gsap.from("[data-collab-box]", {
          y: 26,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-collab-box]",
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
      aria-labelledby="ipr-analytics-heading"
      className="relative bg-ivory py-8 sm:py-10 lg:py-12"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div
            data-ipr-header
            className="inline-flex items-center justify-center gap-3.5"
          >
            <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]">
              IPR, INNOVATION &amp; DATA ANALYTICS
            </span>
          </div>

          <h2
            id="ipr-analytics-heading"
            data-ipr-header
            className="mt-2.5 font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-3 sm:text-[2.45rem] lg:text-[2.75rem]"
          >
            Protecting Ideas &amp; Strengthening Evidence
          </h2>
        </div>

        {/* Two-Column Deep-Dive Cards: IPR Support & Data Analytics */}
        <div
          data-ipr-grid
          className="mt-7 grid grid-cols-1 gap-5 lg:mt-9 lg:grid-cols-2 lg:gap-6"
        >
          {/* Card 1: Intellectual Property Support */}
          <article
            id={IPR_SUPPORT.id}
            data-ipr-card
            className="group flex scroll-mt-24 flex-col justify-between overflow-hidden rounded-[5px] border border-soft-grey bg-white shadow-card transition-shadow duration-300 hover:shadow-card-hover"
          >
            <div>
              <div className="relative aspect-[16/8] w-full overflow-hidden bg-navy-dark">
                <Image
                  src={IPR_SUPPORT.imageSrc}
                  alt={IPR_SUPPORT.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-navy-dark/20 to-transparent"
                />
                <div className="absolute bottom-4 left-5 flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] bg-gold text-navy-dark shadow-sm">
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
                    {IPR_SUPPORT.eyebrow}
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="font-heading text-xl font-semibold text-navy sm:text-2xl">
                  {IPR_SUPPORT.title}
                </h3>

                <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/85">
                  {IPR_SUPPORT.subtitle}
                </p>

                <ul className="mt-4 space-y-2">
                  {IPR_SUPPORT.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 font-body text-sm leading-[1.6] text-charcoal/90 sm:text-[15px]"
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

            {IPR_SUPPORT.note && (
              <div className="mx-5 mb-5 flex items-start gap-2.5 rounded-[5px] border border-gold/35 bg-ivory p-3.5 text-xs leading-relaxed text-charcoal/85 sm:mx-6 sm:mb-6">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>{IPR_SUPPORT.note}</span>
              </div>
            )}
          </article>

          {/* Card 2: Data Analytics & Research Software */}
          <article
            id={DATA_ANALYTICS_SUPPORT.id}
            data-ipr-card
            className="group flex scroll-mt-24 flex-col justify-between overflow-hidden rounded-[5px] border border-soft-grey bg-white shadow-card transition-shadow duration-300 hover:shadow-card-hover"
          >
            <div>
              <div className="relative aspect-[16/8] w-full overflow-hidden bg-navy-dark">
                <Image
                  src={DATA_ANALYTICS_SUPPORT.imageSrc}
                  alt={DATA_ANALYTICS_SUPPORT.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-navy-dark/20 to-transparent"
                />
                <div className="absolute bottom-4 left-5 flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] bg-gold text-navy-dark shadow-sm">
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
                    {DATA_ANALYTICS_SUPPORT.eyebrow}
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="font-heading text-xl font-semibold text-navy sm:text-2xl">
                  {DATA_ANALYTICS_SUPPORT.title}
                </h3>

                <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/85">
                  {DATA_ANALYTICS_SUPPORT.subtitle}
                </p>

                <ul className="mt-4 space-y-2">
                  {DATA_ANALYTICS_SUPPORT.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 font-body text-sm leading-[1.6] text-charcoal/90 sm:text-[15px]"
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

            {DATA_ANALYTICS_SUPPORT.note && (
              <div className="mx-5 mb-5 flex items-start gap-2.5 rounded-[5px] border border-gold/35 bg-ivory p-3.5 text-xs leading-relaxed text-charcoal/85 sm:mx-6 sm:mb-6">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>{DATA_ANALYTICS_SUPPORT.note}</span>
              </div>
            )}
          </article>
        </div>

        {/* Academic Collaboration Full-Width Feature Card */}
        <article
          id={COLLABORATION_SUPPORT.id}
          data-collab-box
          className="mt-7 grid scroll-mt-24 grid-cols-1 items-center overflow-hidden rounded-[5px] border border-soft-grey bg-white shadow-card lg:mt-8 lg:grid-cols-12"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden lg:col-span-5 lg:aspect-auto lg:h-full lg:min-h-[280px]">
            <Image
              src={COLLABORATION_SUPPORT.imageSrc}
              alt={COLLABORATION_SUPPORT.imageAlt}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-center"
            />
          </div>

          <div className="p-5 sm:p-6 lg:col-span-7 lg:p-8">
            <span className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              {COLLABORATION_SUPPORT.eyebrow}
            </span>

            <h3 className="mt-2.5 font-heading text-2xl font-semibold text-navy sm:text-[1.75rem]">
              {COLLABORATION_SUPPORT.title}
            </h3>

            <p className="mt-2.5 font-body text-sm leading-relaxed text-charcoal/85 sm:text-[15px]">
              {COLLABORATION_SUPPORT.subtitle}
            </p>

            <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {COLLABORATION_SUPPORT.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 font-body text-sm leading-[1.6] text-charcoal/90"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {COLLABORATION_SUPPORT.note && (
              <div className="mt-6 flex items-start gap-2.5 rounded-[5px] border border-gold/35 bg-ivory p-3.5 text-xs leading-relaxed text-charcoal/85 sm:text-[13px]">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>{COLLABORATION_SUPPORT.note}</span>
              </div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
