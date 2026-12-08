"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/services";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import type { ServiceRecord } from "@/types/cms";

interface ServicesSectionProps {
  readonly compact?: boolean;
  readonly services?: ServiceRecord[] | null;
}

/**
 * Our Services section featuring:
 * - Mobile (< sm): Modern snap-scroll portrait card rail with numbered badges & dot controls
 * - Tablet (sm - md): Balanced 2 + 3 bento grid
 * - Desktop (lg+): Five-panel diagonal showcase matching the institutional design
 */
export function ServicesSection({
  compact = false,
  services,
}: ServicesSectionProps) {
  const serviceItems: readonly ServiceItem[] =
    services && services.length > 0
      ? services.map((s) => ({
          id: s.id,
          titleLine1: s.title_line_1 || s.title,
          titleLine2: s.title_line_2 || "",
          imageSrc: s.image_url,
          imageAlt: s.image_alt || s.title,
          href: s.cta_url || `/services#${s.slug}`,
        }))
      : SERVICES;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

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

        tl.from("[data-services-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-service-card]",
          {
            y: 28,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.16
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || window.innerWidth >= 640) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(trackCenter - cardCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = index;
      }
    });

    setActiveIndex(closestIdx);
  };

  const scrollToCard = (index: number) => {
    const clampedIndex = Math.max(0, Math.min(serviceItems.length - 1, index));
    const card = cardRefs.current[clampedIndex];
    if (!card) return;

    card.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
    setActiveIndex(clampedIndex);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="our-services-heading"
      className={cn(
        "relative scroll-mt-20 overflow-hidden bg-ivory lg:scroll-mt-[5.25rem]",
        compact
          ? "py-8 sm:py-10 lg:py-12"
          : "py-12 sm:py-16 md:py-20 lg:py-24"
      )}
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Centered Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p
            data-services-header
            className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]"
          >
            OUR SERVICES
          </p>

          <h2
            id="our-services-heading"
            data-services-header
            className="mt-2.5 font-heading text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-3 sm:text-[2.5rem] lg:text-[2.85rem]"
          >
            Comprehensive Academic Support
          </h2>

          <p
            data-services-header
            className="mt-2.5 font-body text-sm leading-relaxed text-charcoal/85 sm:mt-3 sm:text-base"
          >
            End-to-end guidance for researchers, academicians and professionals.
          </p>
        </div>

        {/* Mobile Carousel (< sm) -> Tablet Bento (sm - md) -> Desktop Diagonal Strip (lg+) */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className={cn(
            "-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:flex lg:flex-row lg:items-stretch lg:gap-0",
            compact ? "sm:mt-9 lg:mt-10" : "sm:mt-12 lg:mt-14"
          )}
        >
          {serviceItems.map((service, index) => (
            <Link
              key={service.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              href={service.href}
              data-service-card
              className={cn(
                "group relative block aspect-[4/5] w-[78vw] max-w-[305px] shrink-0 snap-center overflow-hidden rounded-2xl border border-soft-grey/90 bg-navy-dark shadow-card transition-all duration-300 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                "sm:aspect-auto sm:h-[235px] sm:w-auto sm:max-w-none sm:shrink md:h-[265px]",
                index < 2 ? "sm:col-span-3" : "sm:col-span-2",
                compact
                  ? "lg:col-span-1 lg:h-[300px] lg:flex-1 lg:rounded-none lg:border-0 lg:shadow-none xl:h-[330px]"
                  : "lg:col-span-1 lg:h-[340px] lg:flex-1 lg:rounded-none lg:border-0 lg:shadow-none xl:h-[385px]",
                "lg:[clip-path:polygon(11%_0%,100%_0%,89%_100%,0%_100%)]",
                index > 0 && "lg:-ml-5 xl:-ml-[22px]"
              )}
            >
              {/* Service Background Photography */}
              <Image
                src={service.imageSrc}
                alt={service.imageAlt}
                fill
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 78vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                unoptimized={service.imageSrc.startsWith("http")}
              />

              {/* Deep Navy Bottom Gradient Overlay for WCAG Contrast */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/70 via-45% to-navy-dark/15 opacity-95 transition-opacity duration-300 group-hover:opacity-100"
              />

              {/* Mobile & Tablet Glass Badges (hidden on lg+ diagonal strip) */}
              <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between lg:hidden">
                <span className="inline-flex items-center rounded-full border border-gold/40 bg-navy-dark/75 px-2.5 py-1 font-body text-[11px] font-semibold tracking-widest text-gold-light backdrop-blur-md">
                  0{index + 1}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-navy-dark/65 text-white backdrop-blur-md transition-colors duration-200 group-hover:border-gold group-hover:bg-gold group-hover:text-navy-dark">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {/* Subtle Top Gold Accent Bar on Desktop Hover */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 hidden h-[3px] origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 lg:block"
              />

              {/* Two-Line Service Title */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-5 lg:pb-6 lg:pl-6 lg:pr-10 xl:pb-7 xl:pl-7 xl:pr-12">
                <span
                  aria-hidden="true"
                  className="mb-2.5 block h-[2px] w-8 bg-gold transition-all duration-300 group-hover:w-12"
                />
                <h3 className="font-heading text-[1.35rem] font-semibold leading-[1.18] text-white transition-colors duration-200 group-hover:text-gold-light sm:text-xl lg:text-[1.15rem] xl:text-[1.35rem]">
                  {service.titleLine1}
                  <br />
                  {service.titleLine2}
                </h3>
                <span className="mt-2 inline-flex items-center gap-1 font-body text-xs font-medium text-gold-light/90 lg:hidden">
                  Explore service
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile Carousel Controls & Progress Dots */}
        <div className="mt-4 flex items-center justify-between sm:hidden">
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Service slides"
          >
            {serviceItems.map((service, index) => {
              const isActive = activeIndex === index;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${service.titleLine1} ${service.titleLine2}`}
                  onClick={() => scrollToCard(index)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                    isActive
                      ? "w-7 bg-gold"
                      : "w-2 bg-navy/20 hover:bg-navy/40"
                  )}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous service"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-soft-grey bg-white text-navy shadow-sm transition-colors hover:border-gold disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex + 1)}
              disabled={activeIndex === serviceItems.length - 1}
              aria-label="Next service"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-soft-grey bg-white text-navy shadow-sm transition-colors hover:border-gold disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
