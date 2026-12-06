"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Be a Part of Our Activities closing CTA banner for the Activities page,
 * featuring left desk-book photography, diagonal champagne gold divider,
 * deep navy panel, and GSAP reveal.
 */
export function ActivitiesCtaSection() {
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

        tl.from("[data-act-cta-frame]", {
          y: 26,
          opacity: 0,
          duration: 0.75,
          clearProps: "transform,opacity",
        }).from(
          "[data-act-cta-stagger]",
          {
            y: 18,
            opacity: 0,
            duration: 0.62,
            stagger: 0.09,
            clearProps: "transform,opacity",
          },
          0.16
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="be-part-activities"
      aria-labelledby="be-part-activities-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-14 lg:scroll-mt-[5.25rem] lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div
          data-act-cta-frame
          className="relative isolate overflow-hidden rounded-[5px] border border-navy/15 bg-navy shadow-elevated"
        >
          {/* Desktop / Tablet (md+): Left Desk Book Photography */}
          <div className="absolute inset-y-0 left-0 -z-20 hidden w-[50%] overflow-hidden md:block">
            <Image
              src="/images/become_member_bg.png"
              alt="Open book and stacked academic volumes on a warm wooden library desk"
              fill
              sizes="(min-width: 1024px) 50vw, 50vw"
              className="object-cover object-[75%_center]"
            />
          </div>

          {/* Desktop / Tablet (md+): Diagonal Champagne Gold Stripe & Navy Panel */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full md:block"
          >
            <defs>
              <linearGradient
                id="act-cta-gold-stripe"
                x1="0%"
                y1="100%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#C6A052" />
                <stop offset="50%" stopColor="#E8C779" />
                <stop offset="100%" stopColor="#C6A052" />
              </linearGradient>
              <linearGradient
                id="act-cta-navy-panel"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#08243D" />
                <stop offset="100%" stopColor="#061B30" />
              </linearGradient>
            </defs>

            <polygon
              points="632,0 656,0 501,320 477,320"
              fill="url(#act-cta-gold-stripe)"
            />
            <polygon
              points="655,0 1440,0 1440,320 500,320"
              fill="url(#act-cta-navy-panel)"
            />
          </svg>

          {/* Mobile (< md): Top Photography Strip + Gold Divider */}
          <div className="relative h-48 w-full overflow-hidden sm:h-56 md:hidden">
            <Image
              src="/images/become_member_bg.png"
              alt="Open book and stacked academic volumes on a warm wooden library desk"
              fill
              sizes="100vw"
              className="object-cover object-[75%_center]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-gold via-gold-light to-gold"
            />
          </div>

          {/* Content Area */}
          <div className="relative z-10 bg-gradient-to-br from-navy to-navy-dark px-6 py-7 text-center sm:px-8 sm:py-10 sm:text-left md:bg-none md:py-11 md:pl-[47%] md:pr-10 lg:py-14 lg:pl-[46%] lg:pr-14 xl:py-16">
            <h2
              id="be-part-activities-heading"
              data-act-cta-stagger
              className="font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-white sm:text-[2.25rem] lg:text-[2.65rem] xl:text-[2.85rem]"
            >
              Be a Part of Our Activities
            </h2>

            <p
              data-act-cta-stagger
              className="mx-auto mt-3 max-w-lg font-body text-sm leading-[1.68] text-ivory/90 sm:mx-0 sm:mt-4 sm:text-base lg:text-[1.0625rem]"
            >
              Attend, contribute and collaborate through SARIF&apos;s upcoming
              programmes and academic initiatives.
            </p>

            <div data-act-cta-stagger className="mt-6 sm:mt-7">
              <Link
                href="/contact"
                className="group inline-flex w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-[5px] bg-gradient-to-r from-gold to-gold-light px-7 py-3.5 font-body text-sm font-semibold tracking-wide text-navy-dark shadow-gold transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy-dark sm:w-auto sm:py-3"
              >
                <span>View Upcoming Activities</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
