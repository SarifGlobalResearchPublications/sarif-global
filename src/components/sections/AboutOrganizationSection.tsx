"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Second section on the About SARIF page featuring the campus clock tower card,
 * Playfair Display heading, gold accent rule, organizational narrative, and GSAP reveal.
 */
export function AboutOrganizationSection() {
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

        tl.from("[data-org-image]", {
          y: 28,
          opacity: 0,
          duration: 0.82,
          clearProps: "transform,opacity",
        })
          .from(
            "[data-org-stagger]",
            {
              y: 20,
              opacity: 0,
              duration: 0.68,
              stagger: 0.1,
              clearProps: "transform,opacity",
            },
            0.12
          )
          .from(
            "[data-org-divider]",
            {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 0.5,
              clearProps: "transform",
            },
            0.22
          );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="organization"
      aria-labelledby="about-org-heading"
      className="relative scroll-mt-20 bg-ivory py-12 sm:py-16 lg:scroll-mt-[5.25rem] lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left Column: Campus Architecture Card */}
          <div className="lg:col-span-6" data-org-image>
            <div className="group relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-soft-grey bg-white shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:aspect-[16/10]">
              <Image
                src="/images/hero/Sunny Campus Clock Tower Building.png"
                alt="Sunlit university campus clock tower building surrounded by green lawn and trees"
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover object-[58%_center] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Right Column: About the Organization Copy */}
          <div className="lg:col-span-6 lg:pl-2 xl:pl-4">
            <h2
              id="about-org-heading"
              data-org-stagger
              className="text-center font-heading text-[1.6rem] font-semibold leading-[1.14] tracking-[-0.015em] text-navy sm:text-[2.4rem] lg:text-left lg:text-[2.75rem]"
            >
              About the Organization
            </h2>

            <div
              data-org-divider
              aria-hidden="true"
              className="mx-auto my-4 h-[3px] w-14 rounded-full bg-gold sm:my-5 lg:mx-0"
            />

            <div className="space-y-4 text-left font-body text-sm leading-[1.72] text-charcoal/90 sm:space-y-5 sm:text-base lg:text-[1.0625rem]">
              <p data-org-stagger>
                Scholarly Advancement &amp; Research Innovation Forum (SARIF) is
                a multidisciplinary professional platform designed to strengthen
                academic capacity, research quality, scientific communication,
                intellectual property awareness and evidence-based data
                analysis.
              </p>

              <p data-org-stagger>
                The forum connects faculty members, researchers, students,
                clinicians, academicians, industry experts and professional
                association members through structured educational and
                research-oriented activities.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
