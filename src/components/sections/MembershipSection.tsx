"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useJoinModal } from "@/components/common/JoinModalProvider";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

const MEMBERSHIP_HIGHLIGHTS = [
  "Research guidance & scientific writing mentorship",
  "Workshops on IPR, innovation & data analytics",
  "Multidisciplinary academic & industry network",
] as const;

/**
 * Modern Membership banner section featuring a framed dark editorial card,
 * library desk photography backdrop, frosted glass benefits panel, and GSAP animations.
 */
export function MembershipSection() {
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
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });

        tl.from("[data-membership-frame]", {
          y: 28,
          opacity: 0,
          duration: 0.78,
          clearProps: "transform,opacity",
        })
          .from(
            "[data-membership-stagger]",
            {
              y: 20,
              opacity: 0,
              duration: 0.65,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            0.14
          )
          .from(
            "[data-membership-card]",
            {
              y: 24,
              opacity: 0,
              duration: 0.7,
              clearProps: "transform,opacity",
            },
            0.24
          );

        gsap.fromTo(
          "[data-membership-bg]",
          { scale: 1.08, yPercent: -3 },
          {
            scale: 1.02,
            yPercent: 3,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="membership"
      aria-labelledby="become-member-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-12 lg:scroll-mt-[5.25rem] "
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div
          data-membership-frame
          className="relative isolate overflow-hidden rounded-[5px] border border-gold/25 bg-navy-dark text-ivory shadow-elevated"
        >
          {/* Background Desk & Bookshelf Photography */}
          <div className="absolute inset-0 -z-20 overflow-hidden">
            <div
              data-membership-bg
              className="relative -top-[4%] h-[108%] w-full will-change-transform"
            >
              <Image
                src="/images/become_member_bg.png"
                alt="Warm wooden study desk with an open book, pencils, and stacked reference volumes in a library"
                fill
                sizes="(min-width: 1380px) 1300px, 100vw"
                className="object-cover object-[76%_center] sm:object-right"
              />
            </div>
          </div>

          {/* Modern Navy Gradient Scrims & Champagne Gold Radial Glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-dark/95 via-navy/90 to-navy-dark/80 lg:hidden"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 hidden lg:block"
            style={{
              background:
                "linear-gradient(95deg, rgba(6, 27, 48, 0.97) 0%, rgba(8, 36, 61, 0.92) 45%, rgba(8, 36, 61, 0.62) 72%, rgba(8, 36, 61, 0.34) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(198,160,82,0.18),transparent_52%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
          />

          {/* Two-Column Modern Interior */}
          <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 md:p-12 lg:grid-cols-12 lg:gap-10 lg:p-14 xl:p-16">
            {/* Left Column: Editorial Headline & Actions */}
            <div className="text-center lg:col-span-7 lg:text-left">
              <div
                data-membership-stagger
                className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/5 px-3.5 py-1.5 backdrop-blur-md"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-gold"
                />
                <span className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                  SARIF Membership
                </span>
              </div>

              <h2
                id="become-member-heading"
                data-membership-stagger
                className="mt-4 font-heading text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.015em] text-white sm:mt-5 sm:text-[2.5rem] lg:text-[2.95rem] xl:text-[3.2rem]"
              >
                Become a{" "}
                <span className="text-gold-light">SARIF Member</span>
              </h2>

              <p
                data-membership-stagger
                className="mx-auto mt-3.5 max-w-xl font-body text-sm leading-[1.7] text-ivory/85 sm:mt-4 sm:text-base lg:mx-0 lg:text-[1.0625rem]"
              >
                Join a growing community of researchers, academicians and
                professionals committed to research, innovation and knowledge
                sharing.
              </p>

              <div
                data-membership-stagger
                className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
              >
                <button
                  type="button"
                  onClick={openJoinModal}
                  className="group inline-flex w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-button bg-gradient-to-r from-gold to-gold-light px-7 py-3.5 font-body text-sm font-semibold tracking-wide text-navy-dark shadow-gold transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy-dark sm:w-auto sm:py-3"
                >
                  <span>Join Now</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <Link
                  href="/services"
                  className="inline-flex w-full items-center justify-center whitespace-nowrap rounded-button border border-white/25 bg-white/5 px-6 py-3.5 font-body text-sm font-semibold tracking-wide text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/70 hover:bg-white/10 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy-dark sm:w-auto sm:py-3"
                >
                  Explore Services
                </Link>
              </div>
            </div>

            {/* Right Column: Frosted Glass Membership Highlights */}
            <div className="lg:col-span-5" data-membership-card>
              <div className="rounded-2xl border border-white/15 bg-navy-dark/70 p-5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-6 lg:p-7">
                <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
                  Member Highlights
                </p>
                <div
                  aria-hidden="true"
                  className="mt-3 h-px w-12 bg-gold/70"
                />

                <ul className="mt-5 space-y-3.5">
                  {MEMBERSHIP_HIGHLIGHTS.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-3 font-body text-sm leading-relaxed text-ivory/90 sm:text-[15px]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
