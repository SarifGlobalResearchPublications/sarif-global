"use client";

import { useEffect, useRef } from "react";
import { Award, BarChart3, BookOpen, GraduationCap, Lightbulb } from "lucide-react";
import { MEMBERSHIP_BENEFITS, type MembershipBenefit } from "@/data/membership";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

function BenefitIcon({
  iconName,
}: {
  readonly iconName: MembershipBenefit["iconName"];
}) {
  const iconClass = "h-6 w-6 text-gold";
  switch (iconName) {
    case "graduation":
      return <GraduationCap className={iconClass} aria-hidden="true" />;
    case "book":
      return <BookOpen className={iconClass} aria-hidden="true" />;
    case "lightbulb":
      return <Lightbulb className={iconClass} aria-hidden="true" />;
    case "chart":
      return <BarChart3 className={iconClass} aria-hidden="true" />;
    case "award":
      return <Award className={iconClass} aria-hidden="true" />;
  }
}

/**
 * Why Become a Member? five-card benefits showcase with centered symmetrical
 * gold hairlines, responsive bento/5-column layout, and GSAP reveal.
 */
export function WhyMembershipSection() {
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

        tl.from("[data-why-mem-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-why-mem-card]",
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
      id="why-become-member"
      aria-labelledby="why-become-member-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-14 lg:scroll-mt-[5.25rem] lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Header with Symmetrical Gold Hairlines */}
        <div className="mx-auto max-w-4xl text-center">
          <div
            data-why-mem-header
            className="flex items-center justify-center gap-4 sm:gap-6"
          >
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent sm:w-20 md:w-24"
            />
            <h2
              id="why-become-member-heading"
              className="font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              Why Become a Member?
            </h2>
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20 md:w-24"
            />
          </div>

          <p
            data-why-mem-header
            className="mt-2.5 font-body text-sm leading-relaxed text-charcoal/85 sm:mt-3 sm:text-base"
          >
            Access resources, collaborations and opportunities that support your
            academic and research journey.
          </p>
        </div>

        {/* 5 Benefits Cards */}
        <div className="mt-9 grid grid-cols-1 gap-4 sm:mt-11 sm:grid-cols-6 sm:gap-5 lg:mt-12 lg:grid-cols-5 lg:gap-5">
          {MEMBERSHIP_BENEFITS.map((benefit, index) => (
            <article
              key={benefit.id}
              data-why-mem-card
              className={cn(
                "group flex flex-col items-center rounded-[5px] border border-soft-grey bg-white p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-card-hover sm:p-6 lg:col-span-1",
                index < 2 ? "sm:col-span-3" : "sm:col-span-2"
              )}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-gold/30 bg-ivory transition-colors duration-200 group-hover:border-gold group-hover:bg-gold/15">
                <BenefitIcon iconName={benefit.iconName} />
              </div>

              <h3 className="mt-4 font-heading text-lg font-bold leading-snug text-navy sm:text-[1.15rem]">
                {benefit.title}
              </h3>

              <p className="mt-2 font-body text-sm leading-[1.6] text-charcoal/85">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
