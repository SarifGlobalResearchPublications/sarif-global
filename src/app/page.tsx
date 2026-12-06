import { AboutSection } from "@/components/sections/AboutSection";
import { ActivitiesSection } from "@/components/sections/ActivitiesSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { LeadershipSection } from "@/components/sections/LeadershipSection";
import { MembershipSection } from "@/components/sections/MembershipSection";
import { PurposeSection } from "@/components/sections/PurposeSection";
import { ServicesSection } from "@/components/sections/ServicesSection";

export default function HomePage() {
  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* SARIF Hero Section */}
      <HeroSection />

      {/* About SARIF Section */}
      <AboutSection />

      {/* Our Services Section */}
      <ServicesSection />

      {/* Academic Activities Section */}
      <ActivitiesSection />

      {/* Our Purpose Section */}
      <PurposeSection />

      {/* Our Leadership Section */}
      <LeadershipSection />

      {/* Become a SARIF Member Section */}
      <MembershipSection />
    </main>
  );
}
