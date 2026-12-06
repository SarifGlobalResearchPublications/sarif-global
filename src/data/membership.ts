export interface MembershipBenefit {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly iconName: "graduation" | "book" | "lightbulb" | "chart" | "award";
}

export interface MembershipCategory {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly iconName: "graduation" | "flask" | "landmark" | "users";
}

export const MEMBERSHIP_BENEFITS: readonly MembershipBenefit[] = [
  {
    id: "network-collaboration",
    title: "Network & Collaboration",
    description: "Connect with researchers, experts and institutions.",
    iconName: "graduation",
  },
  {
    id: "skill-development",
    title: "Skill Development",
    description: "Enhance research, writing and data-analysis skills.",
    iconName: "book",
  },
  {
    id: "innovation-ip",
    title: "Innovation & IP Awareness",
    description: "Learn about intellectual property, innovation and technology.",
    iconName: "lightbulb",
  },
  {
    id: "publication-support",
    title: "Publication Support",
    description: "Guidance for quality research and ethical publishing.",
    iconName: "chart",
  },
  {
    id: "professional-recognition",
    title: "Professional Recognition",
    description: "Be part of a credible and multidisciplinary academic forum.",
    iconName: "award",
  },
] as const;

export const MEMBERSHIP_CATEGORIES: readonly MembershipCategory[] = [
  {
    id: "student-member",
    title: "Student Member",
    description: "For undergraduate, postgraduate and research students.",
    iconName: "graduation",
  },
  {
    id: "researcher-member",
    title: "Researcher Member",
    description: "For scholars, PhD researchers and academic investigators.",
    iconName: "flask",
  },
  {
    id: "academic-member",
    title: "Academic Member",
    description: "For faculty members, academicians and educational professionals.",
    iconName: "landmark",
  },
  {
    id: "professional-member",
    title: "Professional Member",
    description:
      "For industry experts, clinicians and members of professional associations.",
    iconName: "users",
  },
] as const;
