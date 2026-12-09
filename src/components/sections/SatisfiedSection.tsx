"use client";

import { useEffect, useRef } from "react";
import { Award, BookOpenCheck, ShieldCheck, Sparkles, Star, Users } from "lucide-react";
import { SATISFIED_METRICS } from "@/data/reviews";
import type { ImpactSectionData } from "@/lib/cms";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

const METRIC_ICONS = [Users, BookOpenCheck, Award, Sparkles] as const;

/**
 * Satisfied Scholars & Institutional Impact section featuring GSAP ScrollTrigger
 * counter animations, trust badges, and responsive dark-navy editorial cards.
 */
export function SatisfiedSection({
  data,
}: {
  /** Content from the database; null = database unavailable (use built-ins). */
  data: ImpactSectionData | null;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  const settings = data?.settings ?? null;
  const eyebrow = settings?.eyebrow ?? "SCHOLAR TRUST & IMPACT";
  const headingPlain = settings ? settings.heading_plain : "Satisfied Scholars &";
  const headingHighlight = settings
    ? settings.heading_highlight
    : "Proven Outcomes";
  const showRating = settings ? settings.show_rating : true;
  const ratingText = settings?.rating_text ?? "4.9 / 5.0 Scholar Rating";
  const metrics = data
    ? data.metrics.map((m) => ({
        id: m.id,
        value: m.value,
        suffix: m.suffix,
        label: m.label,
        detail: m.detail,
      }))
    : SATISFIED_METRICS;
  const hasMetrics = metrics.length > 0;
  const gridCols =
    metrics.length >= 4
      ? "lg:grid-cols-4"
      : metrics.length === 3
        ? "lg:grid-cols-3"
        : metrics.length === 2
          ? "lg:grid-cols-2"
          : "lg:grid-cols-1";

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !hasMetrics) return;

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

        tl.from("[data-satisfied-header]", {
          y: 22,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-satisfied-card]",
          {
            y: 28,
            opacity: 0,
            duration: 0.72,
            stagger: 0.1,
            clearProps: "transform,opacity",
          },
          0.16
        );

        const counters = gsap.utils.toArray<HTMLElement>("[data-satisfied-count]");
        counters.forEach((el) => {
          const targetValue = Number(el.dataset.target ?? "0");
          const suffix = el.dataset.suffix ?? "";
          const counter = { val: 0 };

          gsap.to(counter, {
            val: targetValue,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${Math.round(counter.val)}${suffix}`;
            },
          });
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [hasMetrics]);

  // Every card hidden/deleted by an admin: hide the whole section.
  if (!hasMetrics) return null;

  return (
    <section
      ref={sectionRef}
      id="impact"
      aria-labelledby="satisfied-scholars-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-navy-dark py-12 text-ivory sm:py-16 lg:scroll-mt-[5.25rem] lg:py-20"
    >
      {/* Ambient Champagne Gold & Navy Radial Highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(198,160,82,0.16),transparent_48%),radial-gradient(circle_at_85%_80%,rgba(232,199,121,0.12),transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
      />

      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Header Row */}
        <div className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:items-end lg:text-left">
          <div className="max-w-2xl">
            <div
              data-satisfied-header
              className="inline-flex items-center justify-center gap-3 lg:justify-start"
            >
              <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold-light sm:text-[13px]">
                {eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-14 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20"
              />
            </div>

            <h2
              id="satisfied-scholars-heading"
              data-satisfied-header
              className="mt-2.5 font-heading text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.015em] text-white sm:mt-3 sm:text-[2.4rem] lg:text-[2.75rem]"
            >
              {headingPlain}
              {headingPlain && headingHighlight ? " " : ""}
              <span className="text-gold-light">{headingHighlight}</span>
            </h2>
          </div>

          {/* Verified Rating Pill */}
          {showRating && (
          <div
            data-satisfied-header
            className="inline-flex items-center gap-3 rounded-full border border-gold/35 bg-white/5 px-4 py-2.5 backdrop-blur-md"
          >
            <div className="flex items-center gap-1 text-gold-light" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-gold-light text-gold-light" />
              ))}
            </div>
            <div className="h-4 w-px bg-white/20" aria-hidden="true" />
            <span className="font-body text-xs font-semibold tracking-wide text-ivory sm:text-[13px]">
              {ratingText}
            </span>
            <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
          </div>
          )}
        </div>

        {/* 4 Metric Cards */}
        <div className={`mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 ${gridCols} lg:gap-6`}>
          {metrics.map((metric, index) => {
            const Icon = METRIC_ICONS[index % METRIC_ICONS.length];
            return (
              <article
                key={metric.id}
                data-satisfied-card
                className="group relative flex flex-col justify-between rounded-card border border-white/12 bg-navy/70 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:bg-navy/90 sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold-light transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-r from-gold/35 to-transparent"
                  />
                </div>

                <div className="mt-5">
                  <p
                    data-satisfied-count
                    data-target={metric.value}
                    data-suffix={metric.suffix}
                    className="font-heading text-3xl font-bold tracking-tight text-gold-light sm:text-4xl lg:text-[2.6rem]"
                  >
                    {metric.value}
                    {metric.suffix}
                  </p>
                  <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-white">
                    {metric.label}
                  </h3>
                  <p className="mt-2 font-body text-xs leading-relaxed text-ivory/75 sm:text-[13px]">
                    {metric.detail}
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
