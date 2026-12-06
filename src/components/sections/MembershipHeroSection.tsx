"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Users } from "lucide-react";
import { useJoinModal } from "@/components/common/JoinModalProvider";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

const MEMBERSHIP_HERO_LINES = [
  { text: "Join the", highlight: "SARIF" },
  { text: "Academic Community", highlight: null },
] as const;

/**
 * Editorial hero section for the Membership page featuring deep navy atmospheric
 * gradient, library desk photography, dual CTAs, gold/ivory wave base, and GSAP choreography.
 */
export function MembershipHeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openJoinModal } = useJoinModal();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out", force3D: true },
        });

        tl.fromTo(
          "[data-mem-hero-photo]",
          { scale: 1.07 },
          { scale: 1, duration: 1.5, ease: "power2.out" },
          0
        )
          .from(
            "[data-mem-hero-eyebrow]",
            {
              y: 16,
              opacity: 0,
              duration: 0.55,
              clearProps: "transform,opacity",
            },
            0.04
          )
          .from(
            "[data-mem-hero-line]",
            {
              y: 26,
              opacity: 0,
              duration: 0.72,
              stagger: 0.09,
              clearProps: "transform,opacity",
            },
            0.1
          )
          .from(
            "[data-mem-hero-divider]",
            {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 0.55,
              clearProps: "transform",
            },
            0.34
          )
          .from(
            "[data-mem-hero-desc]",
            {
              y: 18,
              opacity: 0,
              duration: 0.65,
              clearProps: "transform,opacity",
            },
            0.42
          )
          .from(
            "[data-mem-hero-cta]",
            {
              y: 14,
              opacity: 0,
              duration: 0.52,
              stagger: 0.1,
              clearProps: "transform,opacity",
            },
            0.54
          )
          .from(
            "[data-mem-hero-wave]",
            {
              y: 12,
              opacity: 0.85,
              duration: 0.8,
              ease: "power2.out",
              clearProps: "transform,opacity",
            },
            0.12
          );

        gsap.to("[data-mem-hero-parallax]", {
          yPercent: 8,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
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
      aria-labelledby="membership-hero-heading"
      className="relative isolate overflow-hidden bg-navy text-ivory"
    >
      {/* Background Library Desk Photography */}
      <div className="absolute inset-0 -z-20 overflow-hidden lg:left-auto lg:right-0 lg:w-[66%] xl:w-[64%]">
        <div
          data-mem-hero-parallax
          className="relative h-full w-full will-change-transform"
        >
          <div
            data-mem-hero-photo
            className="relative h-full w-full will-change-transform"
          >
            <Image
              src="/images/become_member_bg.png"
              alt="Warm wooden study desk with open book, pencils, and stacked reference volumes"
              fill
              priority
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="object-cover object-right"
            />
          </div>
        </div>
      </div>

      {/* Atmospheric Navy-to-Photo Gradient Scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-dark/95 via-navy/85 to-navy/70 lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, #061B30 0%, #08243D 36%, rgba(8, 36, 61, 0.94) 45%, rgba(8, 36, 61, 0.55) 58%, rgba(8, 36, 61, 0.12) 74%, rgba(8, 36, 61, 0) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-20 bg-gradient-to-b from-navy-dark/35 to-transparent"
      />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pb-20 pt-10 text-center sm:px-6 sm:pb-28 sm:pt-16 sm:text-left md:pb-32 md:pt-20 lg:px-10 lg:pb-16.5 lg:pt-12">
        <div className="mx-auto max-w-xl sm:mx-0 lg:max-w-[36rem]">
          {/* Eyebrow Pill */}
          <div
            data-mem-hero-eyebrow
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/5 px-3.5 py-1.5 backdrop-blur-md"
          >
            <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
              Membership
            </span>
          </div>

          {/* Headline */}
          <h1
            id="membership-hero-heading"
            className="font-heading text-[1.85rem] font-semibold leading-[1.12] tracking-[-0.015em] text-white sm:text-[2.75rem] md:text-[3.125rem] lg:text-[3.35rem] xl:text-[3.625rem]"
          >
            {MEMBERSHIP_HERO_LINES.map((line) => (
              <span
                key={line.text}
                data-mem-hero-line
                className="block will-change-transform"
              >
                {line.text}
                {line.highlight && (
                  <>
                    {" "}
                    <span className="text-gold">{line.highlight}</span>
                  </>
                )}
              </span>
            ))}
          </h1>

          {/* Champagne Gold Divider */}
          <div
            data-mem-hero-divider
            aria-hidden="true"
            className="mx-auto my-4 h-[2px] w-14 bg-gold sm:mx-0 sm:my-6 sm:w-16"
          />

          {/* Description */}
          <p
            data-mem-hero-desc
            className="mx-auto max-w-md font-body text-sm leading-[1.65] text-ivory/90 sm:mx-0 sm:max-w-lg sm:text-base lg:text-[1.0625rem]"
          >
            Be a part of a growing network of researchers, academicians,
            students and professionals committed to research, innovation and
            knowledge sharing.
          </p>

          {/* Action Buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={openJoinModal}
              data-mem-hero-cta
              className="group inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-button bg-gold-light px-6 py-3 font-body text-sm font-semibold tracking-wide text-navy-dark shadow-gold transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:w-auto"
            >
              <span>Become a Member</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <Link
              href="#why-become-member"
              data-mem-hero-cta
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-button border border-ivory/45 bg-navy-dark/55 px-6 py-3 font-body text-sm font-semibold tracking-wide text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-navy-dark/80 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:w-auto"
            >
              <Sparkles className="h-4 w-4 text-gold-light" aria-hidden="true" />
              <span>Membership Benefits</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Organic Gold Ribbon & Warm Ivory Wave */}
      <div
        data-mem-hero-wave
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 right-0 z-10 w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-14 w-full sm:h-20 md:h-24 lg:h-28 xl:h-32"
        >
          <defs>
            <linearGradient
              id="membership-hero-gold-ribbon"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#C6A052" />
              <stop offset="50%" stopColor="#D7B567" />
              <stop offset="100%" stopColor="#E8C779" />
            </linearGradient>
          </defs>

          <path
            d="M0,74 C180,145 430,154 680,104 C960,46 1220,26 1440,86 L1440,160 L0,160 Z"
            fill="url(#membership-hero-gold-ribbon)"
          />
          <path
            d="M0,104 C200,152 445,156 710,114 C965,74 1210,68 1440,126 L1440,160 L0,160 Z"
            fill="#F8F5EF"
          />
        </svg>
      </div>
    </section>
  );
}
