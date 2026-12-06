import type { Metadata } from "next";
import { CollaborateSection } from "@/components/sections/CollaborateSection";
import { IprAnalyticsSection } from "@/components/sections/IprAnalyticsSection";
import { ResearchPublicationSection } from "@/components/sections/ResearchPublicationSection";
import { ServicesHeroSection } from "@/components/sections/ServicesHeroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore SARIF's research planning, scientific writing, publication preparedness, intellectual property (IPR) guidance, data analytics, and academic collaboration services.",
};

export default function ServicesPage() {
  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* Services Hero Section */}
      <ServicesHeroSection />

      {/* Our Services Overview Showcase */}
      <ServicesSection compact />

      {/* Research Planning, Scientific Writing, Publication Preparedness & Integrity */}
      <ResearchPublicationSection />

      {/* Intellectual Property (IPR), Data Analytics & Collaboration */}
      <IprAnalyticsSection />

      {/* Closing CTA Banner */}
      <CollaborateSection />
    </main>
  );
}
