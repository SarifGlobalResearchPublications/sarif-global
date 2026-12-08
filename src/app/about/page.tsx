import type { Metadata } from "next";
import { AboutHeroSection } from "@/components/sections/AboutHeroSection";
import { AboutOrganizationSection } from "@/components/sections/AboutOrganizationSection";
import { CollaborateSection } from "@/components/sections/CollaborateSection";
import { CoreValuesSection } from "@/components/sections/CoreValuesSection";
import { LeadershipSection } from "@/components/sections/LeadershipSection";
import { MentorsTeamSection } from "@/components/sections/MentorsTeamSection";
import { PurposeSection } from "@/components/sections/PurposeSection";
import { getPublishedTeamMembers } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About SARIF",
  description:
    "Learn about the Scholarly Advancement & Research Innovation Forum (SARIF) — our story, purpose, vision, mission, and founding leadership.",
};

export default async function AboutPage() {
  const teamMembers = await getPublishedTeamMembers();

  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* About SARIF Hero Section */}
      <AboutHeroSection />

      {/* About the Organization */}
      <AboutOrganizationSection />

      {/* Vision & Mission */}
      <PurposeSection />

      {/* Our Core Values */}
      <CoreValuesSection />

      {/* Founding Leadership */}
      <LeadershipSection members={teamMembers} />

      {/* Our Mentors & Executive Team */}
      <MentorsTeamSection members={teamMembers} />

      {/* Collaborate with SARIF */}
      <CollaborateSection />
    </main>
  );
}
