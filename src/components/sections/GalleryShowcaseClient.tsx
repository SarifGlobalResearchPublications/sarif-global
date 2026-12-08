"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { GalleryCategoryRecord, GalleryImageRecord } from "@/types/cms";

interface GalleryShowcaseClientProps {
  categories: GalleryCategoryRecord[];
  images: GalleryImageRecord[];
}

export function GalleryShowcaseClient({
  categories,
  images,
}: GalleryShowcaseClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filteredImages = useMemo(() => {
    if (activeCategory === "all") return images;
    return images.filter((img) => img.category_id === activeCategory);
  }, [activeCategory, images]);

  const activeImage =
    lightboxIndex !== null ? filteredImages[lightboxIndex] ?? null : null;

  const goPrev = useCallback(() => {
    if (filteredImages.length === 0) return;
    setLightboxIndex((prev) =>
      prev === null
        ? 0
        : (prev - 1 + filteredImages.length) % filteredImages.length
    );
  }, [filteredImages.length]);

  const goNext = useCallback(() => {
    if (filteredImages.length === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filteredImages.length
    );
  }, [filteredImages.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxIndex, goPrev, goNext]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const activeThumb = thumbRefs.current[lightboxIndex];
    if (activeThumb) {
      activeThumb.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [lightboxIndex]);

  return (
    <section className="bg-ivory py-10 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center sm:overflow-visible">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setLightboxIndex(null);
            }}
            className={`shrink-0 rounded-full px-4 py-2 font-body text-xs font-semibold transition-all sm:text-sm ${
              activeCategory === "all"
                ? "bg-navy text-white shadow-card"
                : "border border-soft-grey bg-white text-navy hover:border-gold"
            }`}
          >
            All ({images.length})
          </button>

          {categories.map((cat) => {
            const count = images.filter(
              (img) => img.category_id === cat.id
            ).length;
            const active = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setLightboxIndex(null);
                }}
                className={`shrink-0 rounded-full px-4 py-2 font-body text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "bg-navy text-white shadow-card"
                    : "border border-soft-grey bg-white text-navy hover:border-gold"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Responsive Gallery Grid */}
        {filteredImages.length === 0 ? (
          <div className="mt-10 rounded-card border border-soft-grey bg-white p-12 text-center font-body text-sm text-charcoal/70">
            No images available in this category yet.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {filteredImages.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative h-44 w-full overflow-hidden rounded-xl border border-soft-grey/80 bg-navy-dark text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-64 lg:h-80"
              >
                <Image
                  src={img.image_url}
                  alt={img.image_alt || img.title}
                  fill
                  sizes="(min-width: 1024px) 32vw, 48vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  unoptimized={img.image_url.startsWith("http")}
                />

                {/* Modern Editorial Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/20 to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-95"
                />

                {/* Top Category Pill & Expand Icon */}
                <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1.5 sm:inset-x-3.5 sm:top-3.5 sm:gap-2">
                  <span className="truncate rounded-full border border-gold/40 bg-navy-dark/70 px-2 py-0.5 font-body text-[9px] font-semibold uppercase tracking-wider text-gold-light backdrop-blur-md sm:px-3 sm:py-1 sm:text-[10px]">
                    {(img.category_id && categoryMap.get(img.category_id)) ||
                      "SARIF"}
                  </span>
                  <span className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-navy-dark/60 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 sm:flex">
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Bottom Overlay Title & Caption */}
                <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4 lg:p-5">
                  <div className="mb-1.5 h-[2px] w-5 bg-gold transition-all duration-300 group-hover:w-12 sm:mb-2 sm:w-7" />
                  <h3 className="line-clamp-1 font-heading text-xs font-semibold text-white transition-colors group-hover:text-gold-light sm:text-base lg:text-lg">
                    {img.title}
                  </h3>
                  {img.caption && (
                    <p className="mt-0.5 hidden line-clamp-1 font-body text-xs text-ivory/80 sm:mt-1 sm:block">
                      {img.caption}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modern Lightbox Popup with Left/Right Arrows & Bottom Thumbnails */}
      {activeImage && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.title}
          className="fixed inset-0 z-[90] flex h-screen w-screen flex-col justify-between bg-navy-dark/95 text-ivory backdrop-blur-md"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-gold/20 px-2.5 py-0.5 font-body text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                  {(activeImage.category_id &&
                    categoryMap.get(activeImage.category_id)) ||
                    "SARIF"}
                </span>
                <span className="font-body text-xs text-ivory/65">
                  {lightboxIndex + 1} / {filteredImages.length}
                </span>
              </div>
              <h3 className="mt-0.5 truncate font-heading text-base font-semibold text-white sm:text-lg">
                {activeImage.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery preview"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Main Image Stage with Left & Right Navigation Buttons */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-3 py-4 sm:px-14">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-navy-dark/80 text-white shadow-elevated backdrop-blur-sm transition-all hover:border-gold hover:bg-gold hover:text-navy-dark sm:left-5 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            <div className="flex max-h-[68vh] w-full max-w-5xl items-center justify-center">
              <Image
                src={activeImage.image_url}
                alt={activeImage.image_alt || activeImage.title}
                width={1400}
                height={950}
                sizes="(min-width: 1024px) 80vw, 95vw"
                className="max-h-[64vh] w-auto max-w-full rounded-[5px] object-contain shadow-elevated"
                unoptimized={activeImage.image_url.startsWith("http")}
              />
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-navy-dark/80 text-white shadow-elevated backdrop-blur-sm transition-all hover:border-gold hover:bg-gold hover:text-navy-dark sm:right-5 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>

          {/* Bottom Caption & Small Thumbnail Strip */}
          <div className="border-t border-white/10 bg-navy-dark/90 px-4 py-3 sm:px-6">
            {activeImage.caption && (
              <p className="mb-2.5 text-center font-body text-xs text-ivory/80 sm:text-sm">
                <span className="sm:hidden">
                  {activeImage.caption.length > 40
                    ? `${activeImage.caption.slice(0, 40).trimEnd()}...`
                    : activeImage.caption}
                </span>
                <span className="hidden sm:inline">{activeImage.caption}</span>
              </p>
            )}

            <div className="mx-auto flex max-w-4xl items-center justify-start gap-1.5 overflow-x-auto px-2 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2">
              {filteredImages.map((thumb, idx) => {
                const isSelected = idx === lightboxIndex;
                return (
                  <button
                    key={thumb.id}
                    ref={(el) => {
                      thumbRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`View ${thumb.title}`}
                    className={`relative h-9 w-12 shrink-0 overflow-hidden rounded-[4px] transition-all sm:h-11 sm:w-14 ${
                      isSelected
                        ? "scale-105 opacity-100 ring-2 ring-gold"
                        : "opacity-45 hover:opacity-90"
                    }`}
                  >
                    <Image
                      src={thumb.image_url}
                      alt={thumb.image_alt || thumb.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                      unoptimized={thumb.image_url.startsWith("http")}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
