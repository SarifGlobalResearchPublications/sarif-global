"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  PenLine,
  Quote,
  Star,
} from "lucide-react";
import {
  SCHOLAR_REVIEWS,
  type ScholarReview,
} from "@/data/reviews";
import type { ScholarReviewRecord } from "@/types/cms";
import { LinkedInFeed, type LinkedInFeedPost } from "@/components/sections/LinkedInFeed";
import { ReviewFormModal } from "@/components/sections/ReviewFormModal";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Home Page Reviews & LinkedIn Community Feed section:
 * - Top: Responsive Scholar Reviews Carousel (1 on mobile, 2 on tablet/desktop) with GSAP slide transitions
 * - Bottom: Responsive LinkedIn Community Posts (1 on mobile, 2 on tablet, 4 on desktop)
 *   with 2-line clamped summaries + Read more / Read less toggle.
 */
export function ReviewsSection({
  reviews: dbReviews,
  linkedinPosts,
  linkedinProfileUrl,
}: {
  /** Approved reviews from the database; null = database unavailable. */
  reviews: readonly ScholarReviewRecord[] | null;
  /** LinkedIn posts to show (already resolved; empty hides the feed). */
  linkedinPosts: readonly LinkedInFeedPost[];
  linkedinProfileUrl?: string | null;
}) {
  // The database is the source of truth. The built-in list is used only when
  // the database cannot be reached at all.
  const reviews: readonly ScholarReview[] = dbReviews
    ? dbReviews.map((r) => ({
        id: r.id,
        name: r.name,
        role: r.role,
        discipline: r.discipline,
        rating: r.rating,
        quote: r.quote,
        outcome: r.outcome ?? undefined,
      }))
    : SCHOLAR_REVIEWS;
  const [reviewFormOpen, setReviewFormOpen] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const reviewTrackRef = useRef<HTMLDivElement>(null);

  // Scholar Reviews Carousel State
  const [reviewsPerView, setReviewsPerView] = useState(2);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);

  const maxReviewIndex = Math.max(0, reviews.length - reviewsPerView);
  const safeReviewIndex = Math.min(reviewIndex, maxReviewIndex);
  const totalReviewDots = maxReviewIndex + 1;

  useEffect(() => {
    const updateResponsiveCounts = () => {
      const w = window.innerWidth;
      if (w < 768) {
        setReviewsPerView(1);
      } else if (w < 1024) {
        setReviewsPerView(2);
      } else {
        setReviewsPerView(2);
      }
    };

    updateResponsiveCounts();
    window.addEventListener("resize", updateResponsiveCounts, { passive: true });
    return () => window.removeEventListener("resize", updateResponsiveCounts);
  }, []);

  // ScrollTrigger Entrance Choreography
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

        tl.from("[data-reviews-header]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        })
          .from(
            "[data-review-carousel]",
            {
              y: 26,
              opacity: 0,
              duration: 0.72,
              clearProps: "transform,opacity",
            },
            0.16
          )
          .from(
            "[data-linkedin-shell]",
            {
              y: 28,
              opacity: 0,
              duration: 0.75,
              clearProps: "transform,opacity",
            },
            0.26
          );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // GSAP Slide Animation for Scholar Reviews Carousel
  useEffect(() => {
    const track = reviewTrackRef.current;
    if (!track) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const targetPercent = -(safeReviewIndex * (100 / reviewsPerView));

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
  }, [safeReviewIndex, reviewsPerView]);

  // Auto-play for Scholar Reviews Carousel
  useEffect(() => {
    if (reviewsPaused) return;

    const timer = window.setInterval(() => {
      setReviewIndex((prev) => (prev >= maxReviewIndex ? 0 : prev + 1));
    }, 5500);

    return () => window.clearInterval(timer);
  }, [reviewsPaused, maxReviewIndex]);

  const handlePrevReview = useCallback(() => {
    setReviewIndex((prev) => (prev <= 0 ? maxReviewIndex : prev - 1));
  }, [maxReviewIndex]);

  const handleNextReview = useCallback(() => {
    setReviewIndex((prev) => (prev >= maxReviewIndex ? 0 : prev + 1));
  }, [maxReviewIndex]);

  // Swipe / drag support for the reviews carousel (touch, pen and mouse).
  // The viewport uses `touch-action: pan-y`, so vertical page scrolling keeps
  // working and only clearly horizontal gestures change the slide.
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const SWIPE_THRESHOLD_PX = 45;

  const handleSwipeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleSwipeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy) * 1.2) {
      return;
    }
    if (dx < 0) handleNextReview();
    else handlePrevReview();
  };

  const handleSwipeCancel = () => {
    swipeStartRef.current = null;
  };

  return (
    <section
      ref={sectionRef}
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative scroll-mt-20 overflow-hidden bg-ivory py-12 sm:py-16 lg:scroll-mt-[5.25rem]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Section Header + Reviews Carousel Controls */}
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:items-end md:text-left">
          <div className="max-w-2xl">
            <div
              data-reviews-header
              className="inline-flex items-center justify-center gap-3 md:justify-start"
            >
              <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]">
                SCHOLAR VOICES &amp; REVIEWS
              </span>
              <span
                aria-hidden="true"
                className="h-px w-14 bg-gradient-to-r from-gold via-gold/60 to-transparent sm:w-20"
              />
            </div>

            <h2
              id="reviews-heading"
              data-reviews-header
              className="mt-2.5 font-heading text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-3 sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              What Our Research Community Says
            </h2>

            <p
              data-reviews-header
              className="mt-3 font-body text-sm leading-relaxed text-charcoal/80 sm:text-base"
            >
              Reflections from scholars, doctoral candidates, and faculty
              collaborators alongside our latest LinkedIn community updates.
            </p>
          </div>

          <div data-reviews-header className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setReviewFormOpen(true)}
              className="inline-flex items-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              Write a Review
            </button>
            {reviews.length > 0 && (
              <>
                    <span className="font-body text-xs font-semibold tracking-widest text-navy/70">
                      {String(safeReviewIndex + 1).padStart(2, "0")} /{" "}
                      {String(totalReviewDots).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={handlePrevReview}
                      aria-label="Previous scholar review"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/20 bg-white text-navy shadow-sm transition-all duration-200 hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextReview}
                      aria-label="Next scholar review"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/20 bg-white text-navy shadow-sm transition-all duration-200 hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
              </>
            )}
          </div>
        </div>

        {/* Part A: Scholar Testimonial Carousel */}
        {reviews.length === 0 ? (
          <div
            data-review-carousel
            className="mt-9 rounded-card border border-dashed border-gold/50 bg-white px-6 py-10 text-center shadow-card sm:mt-11"
          >
            <Quote className="mx-auto h-7 w-7 text-gold/50" aria-hidden="true" />
            <p className="mt-3 font-heading text-lg font-semibold text-navy">
              No reviews yet
            </p>
            <p className="mt-1 font-body text-sm text-charcoal/75">
              Be the first to share your experience with SARIF.
            </p>
          </div>
        ) : (
        <div
          data-review-carousel
          onMouseEnter={() => setReviewsPaused(true)}
          onMouseLeave={() => setReviewsPaused(false)}
          onPointerDown={handleSwipeStart}
          onPointerUp={handleSwipeEnd}
          onPointerCancel={handleSwipeCancel}
          style={{ touchAction: "pan-y" }}
          className="relative mt-9 select-none overflow-hidden sm:mt-11"
        >
          <div ref={reviewTrackRef} className="flex will-change-transform">
            {reviews.map((review) => (
              <div
                key={review.id}
                style={{ width: `${100 / reviewsPerView}%` }}
                className="shrink-0 px-2 sm:px-3"
              >
                <article className="group relative flex h-full flex-col justify-between rounded-card border border-soft-grey bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/55 hover:shadow-card-hover sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="flex items-center gap-1 text-gold"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-gold text-gold"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <Quote
                        className="h-6 w-6 text-gold/35 transition-colors duration-300 group-hover:text-gold/65"
                        aria-hidden="true"
                      />
                    </div>

                    <blockquote className="mt-4 font-body text-sm leading-[1.7] text-charcoal/90 sm:text-[15px]">
                      &ldquo;{review.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-soft-grey/80 pt-4">
                    <div>
                      <p className="font-heading text-base font-bold text-navy">
                        {review.name}
                      </p>
                      <p className="font-body text-xs text-charcoal/75">
                        {review.role} &bull; {review.discipline}
                      </p>
                    </div>

                    {review.outcome && (
                      <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 font-body text-[11px] font-semibold text-navy">
                        {review.outcome}
                      </span>
                    )}
                  </div>
                </article>
              </div>
            ))}
          </div>

          {/* Review Carousel Dots */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {Array.from({ length: totalReviewDots }).map((_, index) => {
              const active = index === safeReviewIndex;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setReviewIndex(index)}
                  aria-label={`Go to review slide ${index + 1}`}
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
        )}

        {/* Part B: LinkedIn posts feed (admin-managed) */}
        {linkedinPosts.length > 0 && (
          <LinkedInFeed posts={linkedinPosts} profileUrl={linkedinProfileUrl} />
        )}
      </div>

      <ReviewFormModal
        open={reviewFormOpen}
        onClose={() => setReviewFormOpen(false)}
      />
    </section>
  );
}
