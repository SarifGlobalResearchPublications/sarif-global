"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import type { WebsiteSettingsRecord } from "@/types/cms";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "About SARIF", href: "/about" },
  { label: "Our Services", href: "/services" },
  { label: "Activities", href: "/activities" },
  { label: "Gallery", href: "/gallery" },
  { label: "Announcements", href: "/announcements" },
  { label: "Membership", href: "/membership" },
  { label: "Contact", href: "/contact" },
] as const;

const FOOTER_MOTTO = [
  "Connect",
  "Create",
  "Protect",
  "Publish",
  "Progress",
] as const;

/**
 * Institutional footer for SARIF featuring the warm ivory four-column layout,
 * contact details, social links, dark navy copyright bar, and GSAP reveal.
 */
export function Footer({
  settings,
}: {
  settings?: WebsiteSettingsRecord | null;
}) {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-footer-col]", {
          y: 22,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: footer,
            start: "top 92%",
            once: true,
          },
        });
      }, footer);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="relative z-40 scroll-mt-20 border-t border-soft-grey bg-ivory text-charcoal lg:scroll-mt-[5.25rem]"
    >
      {/* Main Warm Ivory Footer Grid */}
      <div className="mx-auto w-full max-w-[1380px] px-5 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.9fr_1.45fr_0.75fr] lg:gap-0">
          {/* Column 1: Brand Lockup */}
          <div
            data-footer-col
            className="flex flex-col justify-start lg:pr-8"
          >
            <Link
              href="/"
              className="group inline-flex items-center gap-3 rounded-button focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4"
              aria-label={`${siteConfig.shortName} — ${siteConfig.fullName} Home`}
            >
              <Image
                src="/images/logo/sarif_logo.png"
                alt={`${siteConfig.shortName} crest logo`}
                width={64}
                height={64}
                className="h-14 w-14 shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-16 sm:w-16"
              />
              <div>
                <span className="block font-heading text-2xl font-bold leading-none tracking-tight text-navy sm:text-[1.75rem]">
                  {siteConfig.shortName}
                </span>
                <span className="mt-1 block font-body text-xs font-medium leading-[1.3] text-navy/80">
                  Scholarly Advancement &amp;
                  <br />
                  Research Innovation Forum
                </span>
              </div>
            </Link>
          </div>

          {/* Column 2: Quick Links */}
          <div
            data-footer-col
            className="lg:border-l lg:border-soft-grey lg:px-8"
          >
            <h3 className="font-heading text-base font-bold text-navy sm:text-lg">
              Quick Links
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-1">
              {FOOTER_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-2.5 font-body text-sm font-medium text-charcoal/85 transition-colors duration-200 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-gold transition-transform duration-200 group-hover:scale-125"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Information */}
          <div
            data-footer-col
            className="lg:border-l lg:border-soft-grey lg:px-8"
          >
            <h3 className="font-heading text-base font-bold text-navy sm:text-lg">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-3.5">
              <li>
                <a
                  href={`mailto:${settings?.contact_email || "globalresearchpublications809@gmail.com"}`}
                  className="group flex items-start gap-3 font-body text-sm font-medium text-charcoal/85 transition-colors duration-200 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                >
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="break-all sm:break-normal">
                    {settings?.contact_email || "globalresearchpublications809@gmail.com"}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${(settings?.contact_phone || "+919906851084").replace(/\s+/g, "")}`}
                  className="group flex items-center gap-3 font-body text-sm font-medium text-charcoal/85 transition-colors duration-200 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 text-gold transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span>{settings?.contact_phone || "+91 9906851084"}</span>
                </a>
              </li>
              <li className="flex items-start gap-3 font-body text-sm font-medium text-charcoal/85">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>{settings?.office_address || "Budgam, 191111- Jammu and Kashmir"}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Follow Us */}
          <div
            data-footer-col
            className="lg:border-l lg:border-soft-grey lg:pl-8"
          >
            <h3 className="font-heading text-base font-bold text-navy sm:text-lg">
              Follow Us
            </h3>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {/* LinkedIn */}
              <a
                href={settings?.linkedin_url || "https://www.linkedin.com/in/global-research-publications-01871a39b?utm_source=share_via&utm_content=profile&utm_medium=member_android"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow SARIF on LinkedIn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0A66C2] text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </a>

              {/* WhatsApp */}
              <a
                href={settings?.whatsapp_url || "https://chat.whatsapp.com/IIrMuQvMHqF5DrQMK17qrM"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect with SARIF on WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#25D366] text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.31 20.62C8.76 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 20.15C10.57 20.15 9.12 19.75 7.85 19L7.55 18.82L4.43 19.64L5.26 16.6L5.06 16.29C4.24 14.98 3.81 13.46 3.81 11.91C3.81 7.37 7.5 3.68 12.05 3.68C14.25 3.68 16.32 4.54 17.87 6.09C19.42 7.64 20.28 9.71 20.28 11.92C20.28 16.46 16.59 20.15 12.05 20.15ZM16.57 13.99C16.32 13.87 15.11 13.27 14.88 13.19C14.65 13.11 14.49 13.06 14.32 13.31C14.15 13.56 13.68 14.11 13.54 14.28C13.39 14.45 13.25 14.47 13 14.35C12.75 14.22 11.95 13.96 11.01 13.12C10.27 12.46 9.77 11.65 9.63 11.4C9.49 11.15 9.61 11.02 9.74 10.89C9.85 10.78 9.99 10.6 10.11 10.46C10.23 10.31 10.28 10.21 10.36 10.04C10.44 9.88 10.4 9.73 10.34 9.61C10.28 9.49 9.78 8.28 9.58 7.78C9.38 7.3 9.18 7.36 9.03 7.36C8.89 7.35 8.72 7.35 8.56 7.35C8.39 7.35 8.13 7.41 7.9 7.66C7.68 7.91 7.04 8.5 7.04 9.71C7.04 10.92 7.92 12.09 8.05 12.25C8.17 12.42 9.78 14.9 12.25 15.96C12.84 16.21 13.3 16.36 13.66 16.48C14.25 16.67 14.79 16.64 15.22 16.58C15.7 16.51 16.69 15.98 16.9 15.4C17.1 14.82 17.1 14.32 17.04 14.22C16.98 14.12 16.82 14.06 16.57 13.99Z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/globalresearchpublications809?evlk=MTU0bWd2Mnp1OTYwdQ=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow SARIF on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Dark Navy Copyright & Motto Bar */}
      <div className="border-t border-navy/10 bg-navy-dark text-ivory">
        <div className="mx-auto flex w-full max-w-[1380px] flex-col items-center justify-between gap-2.5 px-5 py-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-10">
          <p className="font-body text-xs text-ivory/85 sm:text-[13px]">
            {settings?.footer_copyright || `© 2026 ${siteConfig.shortName}. All Rights Reserved.`}
          </p>

          <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-body text-xs font-medium text-ivory/90 sm:justify-end sm:text-[13px]">
            {FOOTER_MOTTO.map((word, index) => (
              <span key={word} className="inline-flex items-center gap-2.5">
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-gold"
                  />
                )}
                <span>{word}</span>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
