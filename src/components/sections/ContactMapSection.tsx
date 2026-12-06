"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

const MAP_ADDRESS = "Budgam, 191111 – Jammu and Kashmir";
const GOOGLE_MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=Budgam%2C%20191111%2C%20Jammu%20and%20Kashmir&t=&z=13&ie=UTF8&iwloc=&output=embed";
const GOOGLE_MAPS_EXTERNAL_URL =
  "https://www.google.com/maps/search/?api=1&query=Budgam%2C+191111%2C+Jammu+and+Kashmir";

/**
 * Interactive Google Map section at the bottom of the Contact page
 * displaying the Budgam, 191111 – Jammu and Kashmir location with responsive framing and GSAP reveal.
 */
export function ContactMapSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-contact-map]", {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            once: true,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="location-map"
      aria-labelledby="contact-map-heading"
      className="relative scroll-mt-20 bg-ivory pb-12 pt-2 sm:pb-16 lg:scroll-mt-[5.25rem] lg:pb-20"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Section Header Bar */}
        <div
          data-contact-map
          className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left"
        >
          <div>
            <div className="flex items-center justify-center gap-3 sm:justify-start">
              <span aria-hidden="true" className="h-[2px] w-6 bg-gold" />
              <span className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                Location Map
              </span>
              <span
                aria-hidden="true"
                className="h-[2px] w-6 bg-gold sm:hidden"
              />
            </div>

            <h2
              id="contact-map-heading"
              className="mt-2 font-heading text-[1.6rem] font-semibold tracking-[-0.015em] text-navy sm:text-[2.1rem]"
            >
              Find Us in {MAP_ADDRESS}
            </h2>
          </div>

          <a
            href={GOOGLE_MAPS_EXTERNAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-[5px] border border-gold/50 bg-white px-4 py-2 font-body text-xs font-semibold text-navy shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-navy hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-sm"
          >
            <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>Open in Google Maps</span>
            <ExternalLink
              className="h-3.5 w-3.5 text-gold transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Interactive Map Container */}
        <div
          data-contact-map
          className="mt-5 overflow-hidden rounded-lg border border-soft-grey bg-white p-1.5 shadow-card sm:mt-6 sm:p-2"
        >
          <div className="relative h-[300px] w-full overflow-hidden rounded-[5px] bg-soft-grey/40 sm:h-[380px] lg:h-[440px]">
            <iframe
              src={GOOGLE_MAPS_EMBED_URL}
              title={`Interactive Google Map for ${MAP_ADDRESS}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
