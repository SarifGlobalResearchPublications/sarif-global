export type AdminRoleName = "super_admin" | "content_manager" | "lead_manager";

export type PublishStatus = "draft" | "published";
export type ActivityStatus = "draft" | "published" | "archived";
export type TeamMemberType = "founding" | "executive" | "mentor";
export type MediaFolder =
  | "hero"
  | "services"
  | "team"
  | "activities"
  | "about"
  | "general";

export type ApplicationStatus =
  | "new"
  | "under_review"
  | "contacted"
  | "approved"
  | "rejected"
  | "converted";

export type EnquiryStatus =
  | "new"
  | "read"
  | "contacted"
  | "in_progress"
  | "resolved";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role_id: string | null;
  role_name: AdminRoleName;
  is_active: boolean;
  avatar_url: string | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface HeroHeadlineLine {
  text: string;
  highlight: string | null;
}

export interface HeroSectionData {
  id: string;
  eyebrow: string | null;
  heading: string;
  heading_lines: HeroHeadlineLine[];
  description: string;
  image_url: string;
  image_alt: string;
  imagekit_file_id: string | null;
  primary_cta_text: string;
  primary_cta_url: string;
  secondary_cta_text: string;
  secondary_cta_url: string;
  overlay_opacity: number;
  is_visible: boolean;
  display_order: number;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRecord {
  id: string;
  service_number: string;
  slug: string;
  title: string;
  title_line_1: string;
  title_line_2: string;
  short_description: string;
  full_description: string;
  points: string[];
  note: string | null;
  image_url: string;
  image_alt: string;
  imagekit_file_id: string | null;
  cta_text: string;
  cta_url: string;
  is_featured: boolean;
  is_active: boolean;
  status: PublishStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface AcademicActivityRecord {
  id: string;
  title: string;
  category: string;
  description: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  cover_imagekit_file_id: string | null;
  gallery_images: Array<{ url: string; alt?: string; fileId?: string }>;
  icon_name: string;
  activity_date: string | null;
  location: string | null;
  is_featured: boolean;
  status: ActivityStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface TeamMemberRecord {
  id: string;
  slug: string | null;
  name: string;
  designation: string;
  member_type: TeamMemberType;
  biography: string;
  initials: string | null;
  photo_url: string | null;
  photo_alt: string | null;
  imagekit_file_id: string | null;
  email: string | null;
  linkedin_url: string | null;
  orcid_url: string | null;
  google_scholar_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CommunityApplicationRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  country: string | null;
  city: string | null;
  organization: string | null;
  designation: string | null;
  academic_background: string | null;
  area_of_interest: string | null;
  membership_category: string;
  message: string | null;
  consent: boolean;
  status: ApplicationStatus;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface ContactEnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  service_interested: string | null;
  message: string;
  consent: boolean;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
}

export interface MediaAssetRecord {
  id: string;
  file_name: string;
  url: string;
  imagekit_file_id: string;
  folder: MediaFolder;
  alt_text: string;
  width: number | null;
  height: number | null;
  file_size: number | null;
  mime_type: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettingsRecord {
  id: string;
  site_key: string;
  site_title: string;
  site_tagline: string;
  logo_url: string | null;
  logo_imagekit_file_id: string | null;
  favicon_url: string | null;
  contact_email: string;
  contact_phone: string;
  office_address: string;
  google_maps_url: string | null;
  linkedin_url: string | null;
  whatsapp_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  footer_description: string | null;
  footer_copyright: string | null;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  updated_at: string;
}

export interface ActivityLogRecord {
  id: string;
  admin_id: string | null;
  admin_email: string | null;
  action_type: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export interface GalleryCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryImageRecord {
  id: string;
  category_id: string | null;
  title: string;
  caption: string | null;
  image_url: string;
  image_alt: string | null;
  imagekit_file_id: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ScholarReviewRecord {
  id: string;
  name: string;
  role: string;
  discipline: string;
  rating: number;
  quote: string;
  outcome: string | null;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface CertificateRecord {
  id: string;
  title: string;
  description: string | null;
  issued_label: string | null;
  image_url: string;
  image_alt: string | null;
  imagekit_file_id: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ImpactMetricRecord {
  id: string;
  value: number;
  suffix: string;
  label: string;
  detail: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ImpactSectionSettings {
  id: string;
  site_key: string;
  eyebrow: string;
  heading_plain: string;
  heading_highlight: string;
  show_rating: boolean;
  rating_text: string;
  updated_at: string;
}

export interface LinkedInPostRecord {
  id: string;
  title: string;
  category: string;
  embed_url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type AnnouncementBadgeColor =
  | "gold"
  | "navy"
  | "green"
  | "red"
  | "blue"
  | "purple";

export interface AnnouncementRecord {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  image_url: string | null;
  image_alt: string | null;
  imagekit_file_id: string | null;
  badge_label: string | null;
  badge_color: AnnouncementBadgeColor;
  show_new_badge: boolean;
  new_badge_days: number;
  link_url: string | null;
  link_label: string | null;
  is_pinned: boolean;
  is_published: boolean;
  published_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

/** A live announcement as served to the public site. */
export interface LiveAnnouncement extends AnnouncementRecord {
  /** Computed on the server: the "NEW" tag is still within its window. */
  is_new: boolean;
}

export type AnnouncementHomeLayout = "featured" | "grid";

/** Which homepage section the announcements section comes after. */
export type AnnouncementHomePosition =
  | "after_hero"
  | "after_about"
  | "after_services"
  | "after_activities"
  | "after_purpose"
  | "after_impact"
  | "after_reviews"
  | "after_certificates"
  | "after_leadership"
  | "after_membership";

/** Minimal announcement data for the header menu. */
export interface AnnouncementMenuItem {
  slug: string;
  title: string;
  published_at: string;
  is_new: boolean;
  is_pinned: boolean;
  badge_label: string | null;
  badge_color: AnnouncementBadgeColor;
}

export interface AnnouncementSettings {
  show_on_home: boolean;
  home_count: number;
  /** featured = big first card + list; grid = equal cards */
  home_layout: AnnouncementHomeLayout;
  /** Place on the homepage: after which section. */
  home_position: AnnouncementHomePosition;
  eyebrow: string;
  heading_plain: string;
  heading_highlight: string;
  subtitle: string;
  page_heading_plain: string;
  page_heading_highlight: string;
  page_subtitle: string;
}
