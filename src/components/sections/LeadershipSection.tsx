"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { FOUNDING_TEAM, type LeaderProfile } from "@/data/leadership";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import type { TeamMemberRecord } from "@/types/cms";

interface LeadershipSectionProps {
  readonly members?: TeamMemberRecord[] | null;
}

/**
 * Our Leadership section showcasing the SARIF Founding Team
 * with centered editorial header, portrait cards, gold role badges, and GSAP reveal.
 */
export function LeadershipSection({ members }: LeadershipSectionProps) {
  const dbFounding: LeaderProfile[] = (members ?? [])
    .filter((m) => m.member_type === "founding")
    .map((m) => ({
      id: m.id,
      name: m.name,
      role: m.designation,
      bio: m.biography,
      imageSrc: m.photo_url || "",
      imageAlt: m.photo_alt || `${m.name}, ${m.designation}`,
    }));

  const foundingMembers: readonly LeaderProfile[] =
    dbFounding.length > 0 ? dbFounding : FOUNDING_TEAM;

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

        tl.from("[data-leadership-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-leadership-card]",
          {
            y: 30,
            opacity: 0,
            duration: 0.75,
            stagger: 0.14,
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
      id="leadership"
      aria-labelledby="our-leadership-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-12 lg:scroll-mt-[5.25rem]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div
            data-leadership-header
            className="inline-flex items-center justify-center gap-4"
          >
            <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]">
              OUR LEADERSHIP
            </span>
            <span
              aria-hidden="true"
              className="h-px w-16 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20"
            />
          </div>

          <h2
            id="our-leadership-heading"
            data-leadership-header
            className="mt-2.5 font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-3 sm:text-[2.5rem] lg:text-[2.85rem]"
          >
            Meet the Founding Team
          </h2>
        </div>

        {/* Founding Team Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:gap-8">
          {foundingMembers.map((member) => (
            <article
              key={member.id}
              data-leadership-card
              className="group relative flex flex-col items-center gap-5 rounded-card border border-soft-grey bg-white p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-card-hover sm:flex-row sm:items-start sm:gap-6 sm:p-6 sm:text-left lg:p-7"
            >
              {/* Portrait Frame */}
              <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-xl border border-soft-grey/80 bg-[#ECEAE6] sm:h-44 sm:w-36 md:h-44 md:w-36 lg:h-48 lg:w-44">
                {member.imageSrc ? (
                  <Image
                    src={member.imageSrc}
                    alt={member.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 176px, (min-width: 640px) 144px, 176px"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy to-navy-dark text-ivory">
                    <span className="font-heading text-2xl font-semibold tracking-wide text-gold-light">
                      {member.name
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Member Details */}
              <div className="flex min-w-0 flex-1 flex-col items-center sm:items-start">
                <h3 className="font-heading text-xl font-bold leading-snug text-navy sm:text-[1.35rem] lg:text-2xl">
                  {member.name}
                </h3>

                <span className="mt-2 inline-flex items-center rounded-md bg-gradient-to-r from-gold to-gold-light px-3.5 py-1 font-body text-xs font-semibold tracking-wide text-navy-dark shadow-sm">
                  {member.role}
                </span>

                <p className="mt-3.5 font-body text-sm leading-[1.65] text-charcoal/85 sm:text-[15px]">
                  {member.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
