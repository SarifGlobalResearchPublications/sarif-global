"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { parseLinkedInPost } from "@/lib/linkedin";

export interface LinkedInFeedPost {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly embedUrl: string;
}

const LINKEDIN_BLUE = "#0A66C2";

/** Time between automatic slides. */
const AUTOPLAY_INTERVAL_MS = 7000;
/** Length of each automatic slide animation (slow, gentle glide). */
const AUTOPLAY_GLIDE_MS = 1600;
/** After any manual interaction, autoplay waits this long before resuming. */
const AUTOPLAY_RESUME_DELAY_MS = 9000;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Animates scrollLeft with easing; scroll-snap is suspended while it runs. */
function glideTo(el: HTMLElement, target: number, duration: number): () => void {
  const start = el.scrollLeft;
  const distance = target - start;
  if (Math.abs(distance) < 1) return () => {};

  const prevSnap = el.style.scrollSnapType;
  const prevBehavior = el.style.scrollBehavior;
  el.style.scrollSnapType = "none";
  el.style.scrollBehavior = "auto";

  const startTime = performance.now();
  let frame = 0;
  const restore = () => {
    el.style.scrollSnapType = prevSnap;
    el.style.scrollBehavior = prevBehavior;
  };

  const tick = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    el.scrollLeft = start + distance * easeInOutCubic(t);
    if (t < 1) {
      frame = requestAnimationFrame(tick);
    } else {
      restore();
    }
  };
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    restore();
  };
}

function LinkedInMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  );
}

/**
 * Swipeable LinkedIn posts carousel (native scroll-snap: swipe on touch,
 * drag/trackpad on desktop, arrows everywhere). 1 post per view on mobile,
 * 2 on tablets, 3 on desktop.
 */
export function LinkedInFeed({
  posts,
  profileUrl,
}: {
  posts: readonly LinkedInFeedPost[];
  profileUrl?: string | null;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);
  const visibleRef = useRef(false);
  const lastInteractionRef = useRef(0);
  const cancelGlideRef = useRef<(() => void) | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);
  const [position, setPosition] = useState(1);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 16 : el.clientWidth;

    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);
    setProgress(maxScroll > 0 ? Math.min(1, el.scrollLeft / maxScroll) : 1);
    setPosition(Math.min(posts.length, Math.round(el.scrollLeft / step) + 1));
  }, [posts.length]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [updateScrollState]);

  // Slow automatic sliding. Pauses on hover/focus, after any manual
  // interaction, while off-screen, and for users who prefer reduced motion.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || posts.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const markInteraction = () => {
      lastInteractionRef.current = Date.now();
      cancelGlideRef.current?.();
      cancelGlideRef.current = null;
    };
    const onEnter = () => {
      hoverRef.current = true;
    };
    const onLeave = () => {
      hoverRef.current = false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.35 }
    );
    observer.observe(el);

    el.addEventListener("pointerdown", markInteraction, { passive: true });
    el.addEventListener("wheel", markInteraction, { passive: true });
    el.addEventListener("keydown", markInteraction);
    el.addEventListener("focusin", onEnter);
    el.addEventListener("focusout", onLeave);
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    const timer = window.setInterval(() => {
      if (document.hidden || !visibleRef.current || hoverRef.current) return;
      if (Date.now() - lastInteractionRef.current < AUTOPLAY_RESUME_DELAY_MS) {
        return;
      }

      const first = el.firstElementChild as HTMLElement | null;
      const step = first ? first.offsetWidth + 16 : el.clientWidth;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      const atEnd = el.scrollLeft >= maxScroll - 4;
      const target = atEnd ? 0 : Math.min(maxScroll, el.scrollLeft + step);
      cancelGlideRef.current?.();
      cancelGlideRef.current = glideTo(
        el,
        target,
        atEnd ? AUTOPLAY_GLIDE_MS * 1.6 : AUTOPLAY_GLIDE_MS
      );
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      cancelGlideRef.current?.();
      cancelGlideRef.current = null;
      observer.disconnect();
      el.removeEventListener("pointerdown", markInteraction);
      el.removeEventListener("wheel", markInteraction);
      el.removeEventListener("keydown", markInteraction);
      el.removeEventListener("focusin", onEnter);
      el.removeEventListener("focusout", onLeave);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [posts.length]);

  const scrollByCard = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    lastInteractionRef.current = Date.now();
    cancelGlideRef.current?.();
    cancelGlideRef.current = null;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 16 : el.clientWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * step, behavior: reduce ? "auto" : "smooth" });
  };

  const safeProfileUrl =
    profileUrl && /^https?:\/\//i.test(profileUrl) ? profileUrl : null;

  return (
    <div
      data-linkedin-shell
      className="mt-10 overflow-hidden rounded-card border border-soft-grey bg-white shadow-card sm:mt-14"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-soft-grey bg-gradient-to-r from-[#0A66C2]/[0.06] via-white to-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5 lg:px-8">
        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm sm:h-12 sm:w-12"
            style={{ backgroundColor: LINKEDIN_BLUE }}
          >
            <LinkedInMark className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h3 className="font-heading text-lg font-bold leading-snug text-navy sm:text-xl">
              LinkedIn Highlights &amp; Community Posts
            </h3>
            <p className="mt-0.5 font-body text-xs leading-snug text-charcoal/75 sm:text-[13px]">
              {posts.length} featured research update{posts.length === 1 ? "" : "s"} &amp; scholar recognitions
            </p>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
          {safeProfileUrl && (
            <a
              href={safeProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-button border border-[#0A66C2] bg-white px-3.5 py-2.5 font-body text-xs font-semibold text-[#0A66C2] transition-colors hover:bg-[#0A66C2] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Follow on LinkedIn
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <span className="mr-auto whitespace-nowrap font-body text-xs font-semibold tracking-wider text-navy/70 sm:mr-1">
              {String(position).padStart(2, "0")} / {String(posts.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Previous LinkedIn posts"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/20 bg-white text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-navy/20 disabled:hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Next LinkedIn posts"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/20 bg-white text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-navy/20 disabled:hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Swipeable track */}
      <div className="px-3 pb-2 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div
          ref={scrollerRef}
          tabIndex={0}
          aria-label="LinkedIn posts, scroll horizontally"
          className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-4 [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold [&::-webkit-scrollbar]:hidden"
        >
          {posts.map((post) => {
            const parsed = parseLinkedInPost(post.embedUrl);
            const postUrl = parsed?.postUrl ?? safeProfileUrl;
            return (
              <article
                key={post.id}
                className="flex basis-full shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-soft-grey bg-white shadow-sm transition-shadow duration-200 hover:shadow-card sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.6667rem)]"
              >
                <div className="flex flex-col gap-2 border-b border-soft-grey bg-ivory/50 px-4 py-3">
                  <span className="w-fit rounded-full border border-gold/40 bg-white px-2.5 py-0.5 font-body text-[10px] font-semibold uppercase tracking-wider text-navy">
                    {post.category}
                  </span>
                  <h4 className="line-clamp-2 min-h-[2.5rem] font-heading text-[15px] font-semibold leading-snug text-navy">
                    {post.title}
                  </h4>
                </div>

                <div className="relative h-[520px] w-full bg-white sm:h-[460px]">
                  {/* Placeholder visible until the embedded post paints over it */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex animate-pulse items-center justify-center text-[#0A66C2]/25"
                  >
                    <LinkedInMark className="h-14 w-14" />
                  </div>
                  <iframe
                    src={post.embedUrl}
                    title={post.title}
                    loading="lazy"
                    allowFullScreen
                    className="relative block h-full w-full border-0 bg-white"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-soft-grey bg-white px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-body text-[11px] text-charcoal/70">
                    <LinkedInMark className="h-3.5 w-3.5 text-[#0A66C2]" />
                    SARIF on LinkedIn
                  </span>
                  {postUrl && (
                    <a
                      href={postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-body text-xs font-semibold text-[#0A66C2] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      View post
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Progress bar */}
        <div
          className="mx-auto mb-3 mt-1 h-1 w-full max-w-xs overflow-hidden rounded-full bg-navy/10"
          role="presentation"
        >
          <div
            className="h-full rounded-full bg-gold transition-[width] duration-200"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
