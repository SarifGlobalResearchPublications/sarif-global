import { Images } from "lucide-react";

/**
 * Compact editorial hero section for the SARIF Gallery page.
 */
export function GalleryHeroSection() {
  return (
    <section
      aria-labelledby="gallery-hero-heading"
      className="relative isolate overflow-hidden bg-gradient-to-br from-navy-dark via-navy to-navy-dark text-ivory"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pb-14 pt-8 text-center sm:px-6 sm:pb-16 sm:pt-10 sm:text-left lg:px-10 lg:pb-20 lg:pt-12">
        <div className="mx-auto max-w-2xl sm:mx-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/5 px-3 py-1 backdrop-blur-md">
            <Images className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
              SARIF Gallery
            </span>
          </div>

          <h1
            id="gallery-hero-heading"
            className="font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.015em] text-white sm:text-[2.4rem] lg:text-[2.85rem]"
          >
            Moments of Scholarly{" "}
            <span className="text-gold">Excellence</span>
          </h1>

          <div
            aria-hidden="true"
            className="mx-auto my-3.5 h-[2px] w-14 bg-gold sm:mx-0 sm:my-4 sm:w-16"
          />

          <p className="mx-auto max-w-xl font-body text-sm leading-relaxed text-ivory/85 sm:mx-0 sm:text-base">
            Explore highlights from SARIF seminars, research workshops, campus
            dialogues, and multidisciplinary academic collaborations.
          </p>
        </div>
      </div>

      {/* Bottom Organic Gold Ribbon & Warm Ivory Wave */}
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
