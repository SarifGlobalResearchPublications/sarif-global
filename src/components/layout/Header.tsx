"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Megaphone, Menu, X } from "lucide-react";
import { useJoinModal } from "@/components/common/JoinModalProvider";
import { AnnouncementsMenu } from "@/components/layout/AnnouncementsMenu";
import { HEADER_CTA, NAV_ITEMS } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import type { AnnouncementMenuItem } from "@/types/cms";

/**
 * Primary institutional navigation header for SARIF.
 * Features the official emblem, brand lockup, gold editorial divider,
 * desktop navigation with active gold indicator, and responsive mobile drawer.
 */
export function Header({
  announcements = [],
}: {
  announcements?: readonly AnnouncementMenuItem[];
}) {
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { openJoinModal } = useJoinModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");
  const newAnnouncements = announcements.filter((a) => a.is_new).length;
  const announcementsActive = pathname?.startsWith("/announcements") ?? false;

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-header-item]", {
          y: -10,
          opacity: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
        });
      }, header);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    const handleHashChange = () => {
      setActiveHash(window.location.hash);
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    handleScroll();
    handleHashChange();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isItemActive = (href: string): boolean => {
    if (href === "/") {
      return pathname === "/" && !activeHash;
    }

    if (href.startsWith("/#")) {
      const targetHash = href.slice(1);
      return pathname === "/" && activeHash === targetHash;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleNavClick = (href: string) => {
    if (href === "/") {
      setActiveHash("");
    } else if (href.startsWith("/#")) {
      setActiveHash(href.slice(1));
    }
    setMobileOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-50 w-full border-b border-soft-grey bg-ivory/95 backdrop-blur-md transition-shadow duration-200",
        isScrolled && "shadow-[0_8px_28px_-14px_rgba(8,36,61,0.18)]"
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-button focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="flex h-[4.5rem] items-center justify-between gap-4 sm:h-20 lg:h-[5.25rem]">
          {/* Left: Official Logo + Brand Lockup + Gold Divider */}
          <div data-header-item className="flex min-w-0 items-center gap-4 lg:gap-6">
            <Link
              href="/"
              onClick={() => handleNavClick("/")}
              className="group flex min-w-0 items-center gap-2.5 rounded-button focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:gap-3"
              aria-label={`${siteConfig.shortName} — ${siteConfig.fullName} Home`}
            >
              <Image
                src="/images/logo/sarif_logo.png"
                alt={`${siteConfig.shortName} crest logo`}
                width={70}
                height={65}
                className="h-14 w-14 shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-20 sm:w-20 "
              />
              <div className="min-w-0">
                <span className="block font-heading text-xl font-bold leading-none tracking-tight text-navy sm:text-2xl lg:text-[1.65rem]">
                  {siteConfig.shortName}
                </span>
                <span className="mt-1 block font-body text-[10px] font-medium leading-[1.2] text-navy/80 sm:text-[11px] lg:text-xs">
                  Scholarly Advancement &amp;
                  <br />
                  Research Innovation Forum
                </span>
              </div>
            </Link>

            <div
              className="hidden h-12 w-[2px] absolute left-[470px] shrink-0 bg-gold/95 lg:block "
              aria-hidden="true"
            />
          </div>

          {/* Center: Desktop Navigation */}
          <nav
            data-header-item
            aria-label="Primary navigation"
            className="hidden lg:flex lg:items-center lg:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative whitespace-nowrap py-2 font-body text-[15px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4",
                    active
                      ? "font-semibold text-navy"
                      : "font-semibold text-navy/95 hover:text-navy"
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-gold transition-transform duration-200",
                      active
                        ? "scale-x-100"
                        : "origin-left scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Desktop CTA + Tablet CTA & Mobile Menu Toggle */}
          <div data-header-item className="flex shrink-0 items-center gap-3">
            <AnnouncementsMenu items={announcements} />

            <button
              type="button"
              onClick={openJoinModal}
              className="hidden whitespace-nowrap rounded-button bg-navy px-5 py-2.5 font-body text-sm font-semibold tracking-wide text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-dark hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:inline-flex sm:items-center sm:justify-center"
            >
              {HEADER_CTA.label}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-button border border-soft-grey bg-white/80 text-navy transition-colors duration-200 hover:border-gold hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      <div
        id="mobile-navigation"
        className={cn(
          "overflow-hidden border-t border-soft-grey bg-ivory transition-all duration-300 ease-in-out lg:hidden",
          mobileOpen
            ? "max-h-[32rem] opacity-100"
            : "pointer-events-none max-h-0 border-t-0 opacity-0"
        )}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto flex w-full max-w-[1380px] flex-col gap-1 px-5 py-4 sm:px-6 lg:px-10"
        >
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                aria-current={active ? "page" : undefined}
                tabIndex={mobileOpen ? 0 : -1}
                className={cn(
                  "flex items-center justify-between rounded-button px-3.5 py-2.5 font-body text-[15px] transition-colors duration-150",
                  active
                    ? "bg-white font-semibold text-navy shadow-sm ring-1 ring-soft-grey"
                    : "font-medium text-navy/85 hover:bg-white/70 hover:text-navy"
                )}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    className="h-1.5 w-6 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}

          <Link
            href="/announcements"
            onClick={() => handleNavClick("/announcements")}
            aria-current={announcementsActive ? "page" : undefined}
            tabIndex={mobileOpen ? 0 : -1}
            className={cn(
              "flex items-center justify-between rounded-button px-3.5 py-2.5 font-body text-[15px] transition-colors duration-150",
              announcementsActive
                ? "bg-white font-semibold text-navy shadow-sm ring-1 ring-soft-grey"
                : "font-medium text-navy/85 hover:bg-white/70 hover:text-navy"
            )}
          >
            <span className="inline-flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-gold" aria-hidden="true" />
              Announcements
            </span>
            {newAnnouncements > 0 ? (
              <span className="rounded-full bg-red-600 px-2 py-0.5 font-body text-[10px] font-bold uppercase tracking-wider text-white">
                {newAnnouncements} new
              </span>
            ) : (
              announcementsActive && (
                <span className="h-1.5 w-6 rounded-full bg-gold" aria-hidden="true" />
              )
            )}
          </Link>

          <div className="mt-3 border-t border-soft-grey pt-3 sm:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openJoinModal();
              }}
              tabIndex={mobileOpen ? 0 : -1}
              className="flex w-full items-center justify-center rounded-button bg-navy px-5 py-3 font-body text-sm font-semibold tracking-wide text-white shadow-sm transition-colors duration-200 hover:bg-navy-dark"
            >
              {HEADER_CTA.label}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
