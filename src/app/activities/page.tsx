import type { Metadata } from "next";
import { ActivitiesCtaSection } from "@/components/sections/ActivitiesCtaSection";
import { ActivitiesHeroSection } from "@/components/sections/ActivitiesHeroSection";
import { KeyActivitiesSection } from "@/components/sections/KeyActivitiesSection";
import { OutcomesSection } from "@/components/sections/OutcomesSection";

export const metadata: Metadata = {
  title: "Activities",
  description:
    "Explore SARIF's seminars, webinars, conferences, workshops, expert interactions, capacity-building programmes, and academic outcomes.",
};

export default function ActivitiesPage() {
  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* Activities Hero Section */}
      <ActivitiesHeroSection />

      {/* Our Key Activities Grid */}
      <KeyActivitiesSection />

      {/* Programme Impact / Outcomes That Matter */}
      <OutcomesSection />

      {/* Be a Part of Our Activities CTA */}
      <ActivitiesCtaSection />
    </main>
  );
}
