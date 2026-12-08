import type { Metadata } from "next";
import { GalleryHeroSection } from "@/components/sections/GalleryHeroSection";
import { GalleryShowcaseClient } from "@/components/sections/GalleryShowcaseClient";
import { getPublishedGallery } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Explore SARIF academic seminars, research workshops, campus scholars, and collaborative events photography.",
};

export default async function GalleryPage() {
  const { categories, images } = await getPublishedGallery();

  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      <GalleryHeroSection />
      <GalleryShowcaseClient categories={categories} images={images} />
    </main>
  );
}
