import type { Metadata } from "next";
import { MembershipCategoriesSection } from "@/components/sections/MembershipCategoriesSection";
import { MembershipCtaSection } from "@/components/sections/MembershipCtaSection";
import { MembershipHeroSection } from "@/components/sections/MembershipHeroSection";
import { WhyMembershipSection } from "@/components/sections/WhyMembershipSection";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Join the Scholarly Advancement & Research Innovation Forum (SARIF). Explore membership benefits and categories for students, researchers, academicians, and professionals.",
};

export default function MembershipPage() {
  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* Membership Hero Section */}
      <MembershipHeroSection />

      {/* Why Become a Member? */}
      <WhyMembershipSection />

      {/* Membership Categories */}
      <MembershipCategoriesSection />

      {/* Become a SARIF Member Today CTA */}
      <MembershipCtaSection />
    </main>
  );
}
