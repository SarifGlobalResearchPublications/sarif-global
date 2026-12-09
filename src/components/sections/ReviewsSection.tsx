"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Quote,
  Star,
} from "lucide-react";
import { LINKEDIN_POSTS, SCHOLAR_REVIEWS } from "@/data/reviews";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

/**
 * Home Page Reviews & LinkedIn Community Feed section:
 * - Top: Responsive Scholar Reviews Carousel (1 on mobile, 2 on tablet/desktop) with GSAP slide transitions
 * - Bottom: Responsive LinkedIn Community Posts (1 on mobile, 2 on tablet, 4 on desktop)
 *   with 2-line clamped summaries + Read more / Read less toggle.
 */
export function ReviewsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reviewTrackRef = useRef<HTMLDivElement>(null);
  const feedGridRef = useRef<HTMLDivElement>(null);

  // Scholar Reviews Carousel State
  const [reviewsPerView, setReviewsPerView] = useState(2);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);

  // LinkedIn Posts Carousel State (1 mobile, 2 tablet, 3 desktop)
  const [postsPerPage, setPostsPerPage] = useState(3);
  const [pageIndex, setPageIndex] = useState(0);

  const maxReviewIndex = Math.max(0, SCHOLAR_REVIEWS.length - reviewsPerView);
  const safeReviewIndex = Math.min(reviewIndex, maxReviewIndex);
  const totalReviewDots = maxReviewIndex + 1;

  const totalPages = Math.ceil(LINKEDIN_POSTS.length / postsPerPage);
  const safePageIndex = Math.min(pageIndex, Math.max(0, totalPages - 1));

  useEffect(() => {
    const updateResponsiveCounts = () => {
      const w = window.innerWidth;
      if (w < 768) {
        setReviewsPerView(1);
        setPostsPerPage(1);
      } else if (w < 1024) {
        setReviewsPerView(2);
        setPostsPerPage(2);
      } else {
        setReviewsPerView(2);
        setPostsPerPage(3);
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

  // GSAP Transition for LinkedIn Feed Page Change
  useEffect(() => {
    const grid = feedGridRef.current;
    if (!grid) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const cards = grid.querySelectorAll("[data-linkedin-card]");
    gsap.fromTo(
      cards,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.07,
        ease: "power3.out",
        force3D: true,
        clearProps: "transform,opacity",
      }
    );
  }, [safePageIndex, postsPerPage]);

  const handlePrevReview = useCallback(() => {
    setReviewIndex((prev) => (prev <= 0 ? maxReviewIndex : prev - 1));
  }, [maxReviewIndex]);

  const handleNextReview = useCallback(() => {
    setReviewIndex((prev) => (prev >= maxReviewIndex ? 0 : prev + 1));
  }, [maxReviewIndex]);

  const handlePrevPage = useCallback(() => {
    setPageIndex((prev) => (prev <= 0 ? totalPages - 1 : prev - 1));
  }, [totalPages]);

  const handleNextPage = useCallback(() => {
    setPageIndex((prev) => (prev >= totalPages - 1 ? 0 : prev + 1));
  }, [totalPages]);

  const startIdx = safePageIndex * postsPerPage;
  const visiblePosts = LINKEDIN_POSTS.slice(startIdx, startIdx + postsPerPage);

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

          <div data-reviews-header className="flex items-center gap-3">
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
          </div>
        </div>

        {/* Part A: Scholar Testimonial Carousel */}
        <div
          data-review-carousel
          onMouseEnter={() => setReviewsPaused(true)}
          onMouseLeave={() => setReviewsPaused(false)}
          className="relative mt-9 overflow-hidden sm:mt-11"
        >
          <div ref={reviewTrackRef} className="flex will-change-transform">
            {SCHOLAR_REVIEWS.map((review) => (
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

                    <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 font-body text-[11px] font-semibold text-navy">
                      {review.outcome}
                    </span>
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

        {/* Part B: LinkedIn Embedded Feed Carousel (1 mobile, 2 tablet, 3 desktop) */}
        <div
          data-linkedin-shell
          className="mt-10 rounded-card border border-soft-grey bg-white p-3.5 shadow-card sm:mt-14 sm:p-6 lg:p-8"
        >
          {/* LinkedIn Bar Header */}
          <div className="flex flex-col justify-between gap-3.5 border-b border-soft-grey pb-4 sm:flex-row sm:items-center sm:gap-4 sm:pb-5">
            <div className="flex items-start gap-3 sm:items-center sm:gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A66C2] text-white shadow-sm sm:h-11 sm:w-11">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-base font-bold leading-snug text-navy sm:text-xl">
                  LinkedIn Highlights &amp; Community Posts
                </h3>
                <p className="mt-0.5 font-body text-xs leading-snug text-charcoal/75 sm:text-[13px]">
                  Browse all {LINKEDIN_POSTS.length} featured research updates &amp; scholar recognitions
                </p>
              </div>
            </div>

            <div className="flex w-full items-center justify-between gap-3 border-t border-soft-grey/60 pt-3 sm:w-auto sm:justify-end sm:border-t-0 sm:pt-0">
              <span className="font-body text-xs font-semibold tracking-wider text-navy/75">
                Post {safePageIndex + 1} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevPage}
                  aria-label="Previous LinkedIn posts"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/20 bg-ivory text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextPage}
                  aria-label="Next LinkedIn posts"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/20 bg-ivory text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Embedded LinkedIn Cards Grid: 1 on mobile, 2 on tablet, 3 on desktop */}
          <div
            ref={feedGridRef}
            className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {visiblePosts.map((post, idx) => (
              <article
                key={post.id}
                data-linkedin-card
                className="flex flex-col overflow-hidden rounded-xl border border-soft-grey bg-ivory/40 shadow-sm transition-shadow duration-200 hover:shadow-card"
              >
                {/* Card Top Strip */}
                <div className="flex items-center justify-between gap-2 border-b border-soft-grey bg-white px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy font-body text-[11px] font-bold text-gold-light">
                      {startIdx + idx + 1}
                    </span>
                    <span className="truncate font-heading text-xs font-semibold text-navy sm:text-sm">
                      {post.title}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full border border-gold/35 bg-ivory px-2 py-0.5 font-body text-[10px] font-semibold uppercase tracking-wider text-navy">
                    {post.category}
                  </span>
                </div>

                {/* Responsive Single-Scroll LinkedIn Iframe Container */}
                <div className="relative h-[390px] w-full overflow-x-hidden overflow-y-auto bg-white sm:h-[450px]">
                  <iframe
                    src={post.src}
                    height={post.height}
                    width="100%"
                    scrolling="no"
                    frameBorder="0"
                    allowFullScreen
                    loading="lazy"
                    title={post.title}
                    className="block w-full border-0"
                  />
                </div>

                {/* Card Bottom Link */}
                <div className="mt-auto flex items-center justify-between border-t border-soft-grey bg-white px-3.5 py-2.5">
                  <span className="font-body text-[11px] text-charcoal/70">
                    SARIF LinkedIn
                  </span>
                  <a
                    href="https://www.linkedin.com/in/global-research-publications-01871a39b?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-body text-xs font-semibold text-[#0A66C2] hover:underline"
                  >
                    <span>View</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Page Number Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 sm:mt-6 sm:gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const active = idx === safePageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-label={`Show LinkedIn posts page ${idx + 1}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-full px-2 font-body text-[11px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-8 sm:min-w-[2rem] sm:px-2.5 sm:text-xs",
                    active
                      ? "bg-navy text-gold-light shadow-sm"
                      : "border border-soft-grey bg-ivory text-navy hover:border-gold"
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
