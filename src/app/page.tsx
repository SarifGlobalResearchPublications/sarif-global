import { AboutSection } from "@/components/sections/AboutSection";
import { ActivitiesSection } from "@/components/sections/ActivitiesSection";
import { CertificatesSection } from "@/components/sections/CertificatesSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { LeadershipSection } from "@/components/sections/LeadershipSection";
import { MembershipSection } from "@/components/sections/MembershipSection";
import { PurposeSection } from "@/components/sections/PurposeSection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { SatisfiedSection } from "@/components/sections/SatisfiedSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { LINKEDIN_POSTS } from "@/data/reviews";
import {
  getActiveCertificates,
  getActiveLinkedInPosts,
  getLinkedInFeedVisible,
  getApprovedScholarReviews,
  getImpactSection,
  getPublishedHero,
  getPublishedServices,
  getPublishedTeamMembers,
  getWebsiteSettings,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    hero,
    services,
    teamMembers,
    reviews,
    certificates,
    impact,
    linkedinPosts,
    linkedinVisible,
    settings,
  ] = await Promise.all([
    getPublishedHero(),
    getPublishedServices(),
    getPublishedTeamMembers(),
    getApprovedScholarReviews(),
    getActiveCertificates(),
    getImpactSection(),
    getActiveLinkedInPosts(),
    getLinkedInFeedVisible(),
    getWebsiteSettings(),
  ]);

  // Database is the source of truth; built-in posts only if it is unreachable.
  const feedPosts = !linkedinVisible
    ? []
    : linkedinPosts
    ? linkedinPosts.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        embedUrl: p.embed_url,
      }))
    : LINKEDIN_POSTS.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        embedUrl: p.src,
      }));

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

      {/* Satisfied Scholars & Institutional Impact Section */}
      <SatisfiedSection data={impact} />

      {/* Scholar Reviews & LinkedIn Community Feed Section */}
      <ReviewsSection
        reviews={reviews}
        linkedinPosts={feedPosts}
        linkedinProfileUrl={settings?.linkedin_url ?? null}
      />

      {/* Certificates & Academic Accreditations Carousel Section */}
      <CertificatesSection certificates={certificates} />

      {/* Our Leadership Section */}
      <LeadershipSection members={teamMembers} />

      {/* Become a SARIF Member Section */}
      <MembershipSection />
    </main>
  );
}
