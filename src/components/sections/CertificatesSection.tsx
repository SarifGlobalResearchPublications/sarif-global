"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Expand, X } from "lucide-react";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import type { CertificateRecord } from "@/types/cms";

/** Minimum number of cards per half of the loop so the marquee never shows a gap. */
const MIN_CARDS_PER_HALF = 8;
/** Seconds each card takes to scroll past; controls the auto-scroll speed. */
const SECONDS_PER_CARD = 6;
/** After the visitor swipes/drags, auto-scroll resumes following this pause. */
const RESUME_DELAY_MS = 2500;
/** Horizontal movement (px) before a mouse press counts as a drag, not a click. */
const DRAG_THRESHOLD_PX = 6;

/**
 * Certificates section: a continuous auto-scrolling (marquee) carousel of
 * admin-managed certificate images. Scrolling pauses on hover / keyboard focus
 * / while the preview is open, and falls back to a manually scrollable row when
 * the user prefers reduced motion. Renders nothing when there are no
 * certificates, so the homepage never shows an empty section.
 */
export function CertificatesSection({
  certificates,
}: {
  certificates: readonly CertificateRecord[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<CertificateRecord | null>(null);
  const [dragging, setDragging] = useState(false);

  // Interaction state read by the animation loop (refs: no re-renders needed).
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const pointerDownRef = useRef(false);
  const lastUserMoveRef = useRef(0);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });

  const hasCertificates = certificates.length > 0;

  // The track holds three identical blocks. The visitor starts in the middle
  // one and the loop silently jumps by one block width, so the list is endless
  // in both directions. Small collections are repeated so a block always
  // fills the screen.
  const cardsCount = Math.max(1, certificates.length);
  const setsPerBlock = Math.max(1, Math.ceil(MIN_CARDS_PER_HALF / cardsCount));
  const blockSeconds = cardsCount * setsPerBlock * SECONDS_PER_CARD;
  const copies = setsPerBlock * 3;

  useEffect(() => {
    pausedRef.current = selected !== null;
  }, [selected]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !hasCertificates) return;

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
  }, [hasCertificates]);

  // Auto-scroll loop. The viewport is a normal horizontally scrolling element,
  // so touch swipes (with momentum) work natively; this loop only nudges
  // scrollLeft forward while the visitor is not interacting.
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || !hasCertificates) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let running = false;
    let last = 0;
    let pos = 0;
    let written = 0;

    const blockWidth = () => track.scrollWidth / 3;

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    function frame(now: number) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const block = blockWidth();

      if (block > 0) {
        // Detect movement we did not cause (touch swipe, drag, wheel, keys).
        const current = viewport!.scrollLeft;
        if (Math.abs(current - written) > 1.5) {
          pos = current;
          written = current;
          lastUserMoveRef.current = now;
        }

        const interacting =
          pointerDownRef.current ||
          dragRef.current.active ||
          now - lastUserMoveRef.current < RESUME_DELAY_MS;
        const idle =
          !interacting &&
          !hoverRef.current &&
          !focusRef.current &&
          !pausedRef.current;

        let changed = false;
        if (idle) {
          pos += (block / blockSeconds) * dt;
          changed = true;
        }

        // Jump by one block (invisible: blocks are identical) to stay in the
        // middle block, but never while a finger / mouse is moving the list.
        const settled =
          !pointerDownRef.current &&
          !dragRef.current.active &&
          now - lastUserMoveRef.current > 160;
        if (settled) {
          while (pos >= block * 2) {
            pos -= block;
            changed = true;
          }
          while (pos < block) {
            pos += block;
            changed = true;
          }
        }

        if (changed) {
          viewport!.scrollLeft = pos;
          written = viewport!.scrollLeft;
        }
      }
      raf = requestAnimationFrame(frame);
    }

    // Start in the middle block so there is room to swipe backwards.
    pos = blockWidth();
    viewport.scrollLeft = pos;
    written = viewport.scrollLeft;

    // Only animate while the carousel is actually on screen.
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { threshold: 0.05 }
    );
    observer.observe(viewport);

    return () => {
      observer.disconnect();
      stop();
    };
  }, [hasCertificates, blockSeconds, copies]);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  if (!hasCertificates) return null;

  return (
    <section
      ref={sectionRef}
      id="certificates"
      aria-labelledby="certificates-heading"
      className="relative scroll-mt-20 overflow-hidden bg-ivory py-12 sm:py-16 lg:scroll-mt-[5.25rem]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl text-center md:text-left">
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
        </div>

        {/* Auto-scrolling carousel. Swipe (touch) or drag (mouse) to move it by hand. */}
        <div
          ref={viewportRef}
          data-cert-carousel
          aria-roledescription="carousel"
          aria-label="Certificates, swipe or drag to browse"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") hoverRef.current = true;
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") hoverRef.current = false;
          }}
          onFocus={() => {
            focusRef.current = true;
          }}
          onBlur={() => {
            focusRef.current = false;
          }}
          onPointerDown={(e) => {
            pointerDownRef.current = true;
            if (e.pointerType === "mouse" && e.button === 0) {
              dragRef.current = {
                active: true,
                moved: false,
                startX: e.clientX,
                startLeft: e.currentTarget.scrollLeft,
              };
            }
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag.active) return;
            const dx = e.clientX - drag.startX;
            if (!drag.moved && Math.abs(dx) > DRAG_THRESHOLD_PX) {
              drag.moved = true;
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            if (drag.moved) e.currentTarget.scrollLeft = drag.startLeft - dx;
          }}
          onPointerUp={() => {
            pointerDownRef.current = false;
            lastUserMoveRef.current = performance.now();
            dragRef.current.active = false;
            setDragging(false);
          }}
          onPointerCancel={() => {
            pointerDownRef.current = false;
            lastUserMoveRef.current = performance.now();
            dragRef.current.active = false;
            setDragging(false);
          }}
          onClickCapture={(e) => {
            // A drag must not open the preview of the card under the cursor.
            if (dragRef.current.moved) {
              e.stopPropagation();
              e.preventDefault();
              dragRef.current.moved = false;
            }
          }}
          onDragStart={(e) => e.preventDefault()}
          className={`sarif-marquee relative mt-7 overflow-x-auto overflow-y-hidden py-2 sm:mt-9 ${
            dragging ? "cursor-grabbing select-none" : ""
          }`}
        >
          <div ref={trackRef} className="sarif-marquee-track flex">
            {Array.from({ length: copies }).map((_, copyIndex) => {
              // Only the first copy is exposed to assistive tech / keyboard;
              // the rest exist to make the loop endless but stay clickable.
              const isClone = copyIndex > 0;
              return (
                <div
                  key={copyIndex}
                  aria-hidden={isClone ? true : undefined}
                  className={isClone ? "sarif-marquee-clone flex" : "flex"}
                >
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="w-[280px] shrink-0 px-2 sm:w-[340px] sm:px-3"
                    >
                      <article className="group flex h-full flex-col overflow-hidden rounded-card border border-soft-grey bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-card-hover">
                        <button
                          type="button"
                          onClick={() => setSelected(cert)}
                          tabIndex={isClone ? -1 : undefined}
                          aria-label={`View certificate: ${cert.title}`}
                          className="relative block aspect-[4/3] w-full cursor-zoom-in bg-ivory/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <Image
                            src={cert.image_url}
                            alt={cert.image_alt || cert.title}
                            fill
                            sizes="(min-width: 640px) 340px, 280px"
                            className="object-contain p-2"
                            draggable={false}
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-navy/90 px-2.5 py-1 font-body text-[11px] font-semibold text-white shadow-sm transition-colors duration-200 group-hover:bg-gold group-hover:text-navy">
                            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                            View larger
                          </span>
                        </button>
                        <div className="border-t border-soft-grey/80 p-4">
                          <h3 className="font-heading text-base font-bold leading-snug text-navy">
                            {cert.title}
                          </h3>
                          {cert.issued_label && (
                            <p className="mt-1 font-body text-xs font-semibold uppercase tracking-wider text-gold">
                              {cert.issued_label}
                            </p>
                          )}
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Certificate Preview Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-card border-2 border-gold/60 bg-ivory shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close certificate preview"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-soft-grey bg-white text-navy transition-colors hover:bg-navy hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative h-[72vh] w-full bg-white">
              <Image
                src={selected.image_url}
                alt={selected.image_alt || selected.title}
                fill
                sizes="(min-width: 1280px) 1152px, 100vw"
                className="object-contain p-2 sm:p-4"
              />
            </div>

            <div className="border-t border-gold/30 p-5">
              <h3
                id="cert-modal-title"
                className="font-heading text-xl font-bold text-navy"
              >
                {selected.title}
              </h3>
              {selected.issued_label && (
                <p className="mt-1 font-body text-xs font-semibold uppercase tracking-wider text-gold">
                  {selected.issued_label}
                </p>
              )}
              {selected.description && (
                <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/85">
                  {selected.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
