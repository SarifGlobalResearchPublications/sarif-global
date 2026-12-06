"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  MessageSquareMore,
  MonitorPlay,
  Presentation,
  TrendingUp,
  Users,
} from "lucide-react";
import { KEY_ACTIVITIES, type KeyActivityItem } from "@/data/activities";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

function ActivityIcon({
  iconName,
}: {
  readonly iconName: KeyActivityItem["iconName"];
}) {
  const iconClass = "h-6 w-6 text-gold";
  switch (iconName) {
    case "users":
      return <Users className={iconClass} aria-hidden="true" />;
    case "monitor":
      return <MonitorPlay className={iconClass} aria-hidden="true" />;
    case "presentation":
      return <Presentation className={iconClass} aria-hidden="true" />;
    case "graduation":
      return <GraduationCap className={iconClass} aria-hidden="true" />;
    case "message":
      return <MessageSquareMore className={iconClass} aria-hidden="true" />;
    case "trending":
      return <TrendingUp className={iconClass} aria-hidden="true" />;
  }
}

/**
 * Our Key Activities six-card grid showcasing Seminars, Webinars, Conferences,
 * Workshops, Expert Interactions, and Capacity Building with GSAP reveal.
 */
export function KeyActivitiesSection() {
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

        tl.from("[data-key-act-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-key-act-card]",
          {
            y: 26,
            opacity: 0,
            duration: 0.65,
            stagger: 0.07,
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
      id="key-activities"
      aria-labelledby="key-activities-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-14 lg:scroll-mt-[5.25rem] lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Header with Symmetrical Gold Hairlines */}
        <div className="mx-auto max-w-2xl text-center">
          <div
            data-key-act-header
            className="flex items-center justify-center gap-4 sm:gap-6"
          >
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent sm:w-20 md:w-24"
            />
            <h2
              id="key-activities-heading"
              className="font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              Our Key Activities
            </h2>
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20 md:w-24"
            />
          </div>

          <p
            data-key-act-header
            className="mt-2.5 font-body text-sm leading-relaxed text-charcoal/85 sm:mt-3 sm:text-base"
          >
            Structured programmes to support research, innovation and
            professional development.
          </p>
        </div>

        {/* 6 Activity Cards */}
        <div className="mt-9 grid grid-cols-1 gap-4 sm:mt-11 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-5">
          {KEY_ACTIVITIES.map((activity) => (
            <Link
              key={activity.id}
              href="#be-part-activities"
              data-key-act-card
              className="group relative flex items-start gap-4 rounded-[5px] border border-soft-grey bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/65 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:p-6"
            >
              {/* Left Icon Box */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] border border-gold/30 bg-ivory transition-colors duration-200 group-hover:border-gold group-hover:bg-gold/10">
                <ActivityIcon iconName={activity.iconName} />
              </div>

              {/* Card Body */}
              <div className="min-w-0 flex-1 pb-5">
                <h3 className="font-heading text-lg font-bold leading-snug text-navy sm:text-xl">
                  {activity.title}
                </h3>

                <p className="mt-1.5 font-body text-sm leading-[1.6] text-charcoal/85">
                  {activity.description}
                </p>
              </div>

              {/* Bottom-Right Circular Gold Arrow */}
              <span
                aria-hidden="true"
                className="absolute bottom-4 right-4 inline-flex h-7 w-7 items-center justify-center rounded-full border border-gold/60 text-gold transition-all duration-200 group-hover:border-gold group-hover:bg-gold group-hover:text-navy-dark"
              >
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
