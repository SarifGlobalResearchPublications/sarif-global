import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Megaphone } from "lucide-react";

/** Compact navy hero for the announcements pages (matches the Gallery hero). */
export function AnnouncementsHero({
  title,
  highlight,
  subtitle,
  crumb,
  eyebrow = "News & Updates",
  children,
}: {
  /** Extra content under the heading (badges, meta row). */
  children?: ReactNode;
  eyebrow?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  /** When set, shows "Announcements > crumb" breadcrumbs. */
  crumb?: string;
}) {
  return (
    <section
      aria-labelledby="announcements-hero-heading"
      className="relative isolate overflow-hidden bg-gradient-to-br from-navy-dark via-navy to-navy-dark text-ivory"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pb-14 pt-8 text-center sm:px-6 sm:pb-16 sm:pt-10 sm:text-left lg:px-10 lg:pb-20 lg:pt-12">
        <div className={`mx-auto sm:mx-0 ${crumb ? "max-w-4xl" : "max-w-3xl"}`}>
          {crumb ? (
            <nav aria-label="Breadcrumb" className="mb-3">
              <ol className="inline-flex flex-wrap items-center justify-center gap-1 font-body text-xs text-ivory/70 sm:justify-start">
                <li>
                  <Link href="/" className="hover:text-gold-light">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3 w-3" />
                </li>
                <li>
                  <Link href="/announcements" className="hover:text-gold-light">
                    Announcements
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3 w-3" />
                </li>
                <li aria-current="page" className="max-w-[16rem] truncate text-gold-light">
                  {crumb}
                </li>
              </ol>
            </nav>
          ) : (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/5 px-3 py-1 backdrop-blur-md">
              <Megaphone className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                {eyebrow}
              </span>
            </div>
          )}

          <h1
            id="announcements-hero-heading"
            className={`font-heading font-semibold leading-[1.15] tracking-[-0.015em] text-white ${
              crumb
                ? "text-[1.6rem] sm:text-[2.1rem] lg:text-[2.5rem]"
                : "text-[1.75rem] sm:text-[2.4rem] lg:text-[2.85rem]"
            }`}
          >
            {title}
            {highlight && (
              <>
                {title ? " " : null}
                <span className="text-gold">{highlight}</span>
              </>
            )}
          </h1>

          <div
            aria-hidden="true"
            className="mx-auto my-3.5 h-[2px] w-14 bg-gold sm:mx-0 sm:my-4 sm:w-16"
          />

          {children}

          {subtitle && (
            <p className="mx-auto max-w-xl font-body text-sm leading-relaxed text-ivory/85 sm:mx-0 sm:text-base">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 right-0 z-10 w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-12 md:h-14"
        >
          <path
            d="M0,56 C240,108 520,112 780,74 C1040,36 1260,28 1440,66 L1440,120 L0,120 Z"
            fill="#C6A052"
          />
          <path
            d="M0,78 C240,114 540,116 800,84 C1050,52 1260,48 1440,94 L1440,120 L0,120 Z"
            fill="#F8F5EF"
          />
        </svg>
      </div>
    </section>
  );
}
