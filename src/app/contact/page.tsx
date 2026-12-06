import type { Metadata } from "next";
import { ContactContentSection } from "@/components/sections/ContactContentSection";
import { ContactHeroSection } from "@/components/sections/ContactHeroSection";
import { ContactMapSection } from "@/components/sections/ContactMapSection";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Scholarly Advancement & Research Innovation Forum (SARIF) for research collaborations, academic programmes, membership, or general enquiries.",
};

export default function ContactPage() {
  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* Contact Hero Section */}
      <ContactHeroSection />

      {/* Contact Information, Community Links & Message Form */}
      <ContactContentSection />

      {/* Interactive Google Map */}
      <ContactMapSection />
    </main>
  );
}
