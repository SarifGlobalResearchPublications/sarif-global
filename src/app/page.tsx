import { AnnouncementsSection } from "@/components/announcements/AnnouncementsSection";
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
  getAnnouncementSettings,
  getLiveAnnouncements,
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
    announcementSettings,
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
    getAnnouncementSettings(),
  ]);

  const announcements = announcementSettings.show_on_home
    ? await getLiveAnnouncements(1, announcementSettings.home_count)
    : { items: [], total: 0 };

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

  // The announcements section is placed after the section chosen in admin.
  const announcementsBlock = (
    <AnnouncementsSection
      items={announcements.items}
      total={announcements.total}
      layout={announcementSettings.home_layout}
      eyebrow={announcementSettings.eyebrow}
      headingPlain={announcementSettings.heading_plain}
      headingHighlight={announcementSettings.heading_highlight}
      subtitle={announcementSettings.subtitle}
    />
  );
  const after = (slot: typeof announcementSettings.home_position) =>
    announcementSettings.home_position === slot ? announcementsBlock : null;

  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      {/* SARIF Hero Section */}
      <HeroSection hero={hero} />
      {after("after_hero")}

      {/* About SARIF Section */}
      <AboutSection />
      {after("after_about")}

      {/* Our Services Section */}
      <ServicesSection services={services} />
      {after("after_services")}

      {/* Academic Activities Section */}
      <ActivitiesSection />
      {after("after_activities")}

      {/* Our Purpose Section */}
      <PurposeSection />
      {after("after_purpose")}

      {/* Satisfied Scholars & Institutional Impact Section */}
      <SatisfiedSection data={impact} />
      {after("after_impact")}

      {/* Scholar Reviews & LinkedIn Community Feed Section */}
      <ReviewsSection
        reviews={reviews}
        linkedinPosts={feedPosts}
        linkedinProfileUrl={settings?.linkedin_url ?? null}
      />
      {after("after_reviews")}

      {/* Certificates & Academic Accreditations Carousel Section */}
      <CertificatesSection certificates={certificates} />
      {after("after_certificates")}

      {/* Our Leadership Section */}
      <LeadershipSection members={teamMembers} />
      {after("after_leadership")}

      {/* Become a SARIF Member Section */}
      <MembershipSection />
      {after("after_membership")}
    </main>
  );
}
