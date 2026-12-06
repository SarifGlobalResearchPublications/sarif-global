"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Editorial About SARIF section featuring the library photography frame,
 * champagne gold eyebrow rule, Playfair Display heading, and GSAP scroll reveal.
 */
export function AboutSection() {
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

        tl.from("[data-about-image]", {
          y: 28,
          opacity: 0,
          duration: 0.85,
          clearProps: "transform,opacity",
        }).from(
          "[data-about-stagger]",
          {
            y: 22,
            opacity: 0,
            duration: 0.68,
            stagger: 0.09,
            clearProps: "transform,opacity",
          },
          0.1
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-sarif-heading"
      className="relative scroll-mt-20 overflow-hidden bg-ivory py-10 sm:py-12 lg:scroll-mt-[5.25rem]"
    >
      {/* Subtle Bottom-Right Warm Ivory Decorative Curve */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px right-0 z-0 w-full max-w-3xl opacity-75"
      >
        <svg
          viewBox="0 0 800 120"
          preserveAspectRatio="none"
          className="block h-14 w-full sm:h-20 lg:h-24"
        >
          <path
            d="M0,120 C240,120 460,96 630,44 C705,21 758,6 800,0 L800,120 Z"
            fill="#EFE9DF"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 md:gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left Column: Organic Editorial Photo Frame */}
          <div className="lg:col-span-6" data-about-image>
            <div className="relative mx-auto w-full max-w-[640px] lg:max-w-none">
              <Image
                src="/images/about/about_image3.png"
                alt="Stacked academic books beside a green plant in a sunlit research library"
                width={1408}
                height={1117}
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="block h-auto w-full object-contain drop-shadow-[0_18px_36px_rgba(8,36,61,0.1)] transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Right Column: Editorial Copy */}
          <div className="text-center lg:col-span-6 lg:pl-2 lg:text-left xl:pl-6">
            {/* Eyebrow + Fading Champagne Gold Line */}
            <div
              data-about-stagger
              className="flex items-center justify-center gap-3 sm:gap-4 lg:justify-start"
            >
              <span
                aria-hidden="true"
                className="h-px w-10 bg-gradient-to-l from-gold via-gold/60 to-transparent lg:hidden"
              />
              <span className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold sm:text-[13px]">
                ABOUT SARIF
              </span>
              <span
                aria-hidden="true"
                className="h-px w-10 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-24"
              />
            </div>

            {/* Section Heading */}
            <h2
              id="about-sarif-heading"
              data-about-stagger
              className="mt-3 font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-5 sm:text-[2.5rem] lg:text-[2.85rem] xl:text-[3.125rem]"
            >
              Advancing
              <br />
              Research, Scholarship
              <br />
              and Innovation
            </h2>

            {/* Supporting Paragraph */}
            <p
              data-about-stagger
              className="mx-auto mt-4 max-w-xl font-body text-sm leading-[1.7] text-charcoal/90 sm:mt-6 sm:text-base lg:mx-0 lg:text-[1.0625rem]"
            >
              SARIF is a multidisciplinary professional platform designed to
              strengthen academic capacity, research quality, scientific
              communication, intellectual property awareness and evidence-based
              data analysis.
            </p>

            {/* Learn More Action Link */}
            <div data-about-stagger className="mt-6 sm:mt-8">
              <Link
                href="/about"
                className="group inline-flex items-center gap-2.5 border-b border-gold pb-1.5 font-body text-sm font-semibold tracking-wide text-gold transition-colors duration-200 hover:border-navy hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 sm:text-[15px]"
              >
                <span>Learn More</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 sm:ml-12"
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
