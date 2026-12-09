"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from "lucide-react";
import { CERTIFICATES, type CertificateItem } from "@/data/certificates";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Responsive Certificates & Institutional Milestones Carousel section
 * featuring GSAP ScrollTrigger entrance, smooth slide transitions, auto-play
 * with pause-on-hover, and an interactive certificate preview modal.
 */
export function CertificatesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [slidesPerView, setSlidesPerView] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  const maxIndex = Math.max(0, CERTIFICATES.length - slidesPerView);
  const safeCurrentIndex = Math.min(currentIndex, maxIndex);

  useEffect(() => {
    const updateSlidesPerView = () => {
      if (window.innerWidth < 768) {
        setSlidesPerView(1);
      } else if (window.innerWidth < 1024) {
        setSlidesPerView(2);
      } else {
        setSlidesPerView(3);
      }
    };

    updateSlidesPerView();
    window.addEventListener("resize", updateSlidesPerView, { passive: true });
    return () => window.removeEventListener("resize", updateSlidesPerView);
  }, []);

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

        tl.from("[data-cert-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }).from(
          "[data-cert-carousel]",
          {
            y: 28,
            opacity: 0,
            duration: 0.75,
            clearProps: "transform,opacity",
          },
          0.16
        );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const targetPercent = -(safeCurrentIndex * (100 / slidesPerView));

    if (prefersReducedMotion) {
      gsap.set(track, { xPercent: targetPercent });
      return;
    }

    gsap.to(track, {
      xPercent: targetPercent,
      duration: 0.65,
      ease: "power3.out",
      force3D: true,
    });
  }, [safeCurrentIndex, slidesPerView]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || selectedCert) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 5200);

    return () => window.clearInterval(timer);
  }, [isPaused, maxIndex, selectedCert]);

  useEffect(() => {
    if (!selectedCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCert]);

  const totalDots = maxIndex + 1;

  return (
    <section
      ref={sectionRef}
      id="certificates"
      aria-labelledby="certificates-heading"
      className="relative scroll-mt-20 overflow-hidden bg-ivory py-12 sm:py-16 lg:scroll-mt-[5.25rem]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Header Row */}
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:items-end md:text-left">
          <div className="max-w-2xl">
            <div
              data-cert-header
              className="inline-flex items-center justify-center gap-3 md:justify-start"
            >
              <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]">
                RECOGNITION &amp; CREDENTIALS
              </span>
              <span
                aria-hidden="true"
                className="h-px w-14 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20"
              />
            </div>

            <h2
              id="certificates-heading"
              data-cert-header
              className="mt-2.5 font-heading text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-3 sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              Certificates &amp; Academic Accreditations
            </h2>
            <p
              data-cert-header
              className="mt-3 font-body text-sm leading-relaxed text-charcoal/80 sm:text-base"
            >
              Verified credentials awarded across SARIF research mentorship
              cohorts, scientific writing clinics, IPR workshops, and symposiums.
            </p>
          </div>

          {/* Desktop / Tablet Carousel Controls */}
          <div
            data-cert-header
            className="flex items-center gap-3"
          >
            <span className="font-body text-xs font-semibold tracking-widest text-navy/70">
              {String(safeCurrentIndex + 1).padStart(2, "0")} /{" "}
              {String(totalDots).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous certificates"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/20 bg-white text-navy shadow-sm transition-all duration-200 hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next certificates"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/20 bg-white text-navy shadow-sm transition-all duration-200 hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Carousel Viewport */}
        <div
          data-cert-carousel
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative mt-9 overflow-hidden sm:mt-11"
        >
          <div
            ref={trackRef}
            className="flex will-change-transform"
          >
            {CERTIFICATES.map((cert) => (
              <div
                key={cert.id}
                style={{ width: `${100 / slidesPerView}%` }}
                className="shrink-0 px-2 sm:px-3"
              >
                <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-soft-grey bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-card-hover">
                  {/* Top Gold Accent Bar */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-gold to-navy"
                  />

                  <div>
                    {/* Certificate Seal & Category */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-navy text-gold-light shadow-sm transition-transform duration-300 group-hover:scale-105">
                        <Award className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-wider text-navy">
                        <BadgeCheck className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        {cert.category}
                      </span>
                    </div>

                    {/* Title & Meta */}
                    <p className="mt-4 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                      {cert.credentialCode} • {cert.dateLabel}
                    </p>
                    <h3 className="mt-1.5 font-heading text-lg font-bold leading-snug text-navy sm:text-xl">
                      {cert.title}
                    </h3>
                    <p className="mt-2.5 font-body text-sm leading-relaxed text-charcoal/80">
                      {cert.summary}
                    </p>

                    {/* Highlight Chips */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {cert.highlights.map((item) => (
                        <span
                          key={item}
                          className="rounded-md border border-soft-grey bg-ivory/70 px-2.5 py-1 font-body text-[11px] font-medium text-navy/85"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="mt-6 flex items-center justify-between border-t border-soft-grey/80 pt-4">
                    <span className="font-body text-xs font-medium text-charcoal/70">
                      {cert.issuedTo}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="inline-flex items-center gap-1.5 font-body text-xs font-semibold text-navy transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <span>Preview</span>
                      <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Dot Indicators */}
        <div className="mt-7 flex items-center justify-center gap-2">
          {Array.from({ length: totalDots }).map((_, index) => {
            const active = index === safeCurrentIndex;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`Go to certificate slide ${index + 1}`}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                  active
                    ? "w-8 bg-gold"
                    : "w-2 bg-navy/20 hover:bg-navy/40"
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Certificate Lightbox Modal */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-card border-2 border-gold/60 bg-ivory p-6 shadow-elevated sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCert(null)}
              aria-label="Close certificate preview"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-soft-grey bg-white text-navy transition-colors hover:bg-navy hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="border border-gold/40 bg-white p-6 text-center sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 bg-navy text-gold-light">
                <Award className="h-7 w-7" aria-hidden="true" />
              </div>

              <p className="mt-4 font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                Scholarly Advancement &amp; Research Innovation Forum
              </p>

              <h3
                id="cert-modal-title"
                className="mt-2 font-heading text-2xl font-bold text-navy sm:text-[1.75rem]"
              >
                {selectedCert.title}
              </h3>

              <div
                aria-hidden="true"
                className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent"
              />

              <p className="font-body text-sm leading-relaxed text-charcoal/85 sm:text-base">
                {selectedCert.summary}
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {selectedCert.highlights.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-gold/35 bg-ivory px-3 py-1 font-body text-xs font-medium text-navy"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-soft-grey pt-4 text-xs text-charcoal/70 sm:flex-row">
                <span>
                  Credential ID:{" "}
                  <strong className="text-navy">{selectedCert.credentialCode}</strong>
                </span>
                <span>
                  Issued To: <strong className="text-navy">{selectedCert.issuedTo}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
