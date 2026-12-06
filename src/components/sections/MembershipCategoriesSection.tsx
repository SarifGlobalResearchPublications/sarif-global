"use client";

import { useEffect, useRef } from "react";
import { FlaskConical, GraduationCap, Landmark, Users } from "lucide-react";
import {
  MEMBERSHIP_CATEGORIES,
  type MembershipCategory,
} from "@/data/membership";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

function CategoryIcon({
  iconName,
}: {
  readonly iconName: MembershipCategory["iconName"];
}) {
  const iconClass = "h-7 w-7 text-gold-light";
  switch (iconName) {
    case "graduation":
      return <GraduationCap className={iconClass} aria-hidden="true" />;
    case "flask":
      return <FlaskConical className={iconClass} aria-hidden="true" />;
    case "landmark":
      return <Landmark className={iconClass} aria-hidden="true" />;
    case "users":
      return <Users className={iconClass} aria-hidden="true" />;
  }
}

/**
 * Membership Categories four-card showcase featuring deep navy icon headers,
 * warm white descriptions, responsive 4-column grid, and GSAP reveal.
 */
export function MembershipCategoriesSection() {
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

        tl.from("[data-mem-cat-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-mem-cat-card]",
          {
            y: 28,
            opacity: 0,
            duration: 0.68,
            stagger: 0.1,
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
      id="membership-categories"
      aria-labelledby="membership-categories-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-12 lg:scroll-mt-[5.25rem] sm:mt[-50px]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Header with Symmetrical Gold Hairlines */}
        <div className="mx-auto max-w-4xl text-center">
          <div
            data-mem-cat-header
            className="flex items-center justify-center gap-4 sm:gap-6"
          >
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent sm:w-20 md:w-24"
            />
            <h2
              id="membership-categories-heading"
              className="font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              Membership Categories
            </h2>
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20 md:w-24"
            />
          </div>

          <p
            data-mem-cat-header
            className="mt-2.5 font-body text-sm leading-relaxed text-charcoal/85 sm:mt-3 sm:text-base"
          >
            Choose the membership that best fits your academic or professional
            profile.
          </p>
        </div>

        {/* 4 Category Cards */}
        <div className="mt-9 grid grid-cols-1 gap-5 sm:mt-11 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
          {MEMBERSHIP_CATEGORIES.map((category) => (
            <article
              key={category.id}
              data-mem-cat-card
              className="group flex flex-col overflow-hidden rounded-[5px] border border-soft-grey bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/65 hover:shadow-card-hover"
            >
              {/* Navy Top Header */}
              <div className="flex flex-col items-center justify-center bg-gradient-to-br from-navy to-navy-dark px-5 py-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-gold/35 bg-white/5 transition-transform duration-300 group-hover:scale-105">
                  <CategoryIcon iconName={category.iconName} />
                </div>

                <h3 className="mt-3.5 font-heading text-lg font-semibold text-white sm:text-xl">
                  {category.title}
                </h3>
              </div>

              {/* Champagne Gold Accent Hairline */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-gold/40 via-gold to-gold/40"
              />

              {/* White Description Body */}
              <div className="flex flex-1 items-center justify-center p-5 text-center sm:p-6">
                <p className="font-body text-sm leading-[1.65] text-charcoal/85 sm:text-[15px]">
                  {category.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
