import { AboutSection } from "@/components/sections/AboutSection";
import { ActivitiesSection } from "@/components/sections/ActivitiesSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { LeadershipSection } from "@/components/sections/LeadershipSection";
import { MembershipSection } from "@/components/sections/MembershipSection";
import { PurposeSection } from "@/components/sections/PurposeSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import {
  getPublishedHero,
  getPublishedServices,
  getPublishedTeamMembers,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [hero, services, teamMembers] = await Promise.all([
    getPublishedHero(),
    getPublishedServices(),
    getPublishedTeamMembers(),
  ]);

  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* SARIF Hero Section */}
      <HeroSection hero={hero} />

      {/* About SARIF Section */}
      <AboutSection />

      {/* Our Services Section */}
      <ServicesSection services={services} />

      {/* Academic Activities Section */}
      <ActivitiesSection />

      {/* Our Purpose Section */}
      <PurposeSection />

      {/* Our Leadership Section */}
      <LeadershipSection members={teamMembers} />

      {/* Become a SARIF Member Section */}
      <MembershipSection />
    </main>
  );
}
