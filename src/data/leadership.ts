export interface LeaderProfile {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly bio: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export interface MentorProfile extends Omit<LeaderProfile, "imageSrc"> {
  readonly imageSrc?: string;
  readonly initials: string;
}

export const FOUNDING_TEAM: readonly LeaderProfile[] = [
  {
    id: "abrar-ahmad-zargar",
    name: "Mr. Abrar Ahmad Zargar",
    role: "Founder & Director",
    bio: "Leading SARIF with a vision to strengthen research, collaboration and responsible academic advancement.",
    imageSrc: "/images/team/Abrar_Ahmad_Zargar.png",
    imageAlt: "Portrait of Mr. Abrar Ahmad Zargar, Founder & Director of SARIF",
  },
  {
    id: "sameer-ul-mushtaq",
    name: "Mr. Sameer Ul Mushtaq",
    role: "Co-Founder",
    bio: "Committed to building an inclusive academic network that promotes learning, innovation and scholarly impact.",
    imageSrc: "/images/team/Sameer_Ul_Mushtaq.png",
    imageAlt: "Portrait of Mr. Sameer Ul Mushtaq, Co-Founder of SARIF",
  },
] as const;

export const MENTORS_EXECUTIVE_TEAM: readonly MentorProfile[] = [
  {
    id: "gourab-raina",
    name: "Mr. Gourab Raina",
    role: "President",
    bio: "Providing strategic direction and overall leadership to SARIF.",
    imageSrc: "/images/team/Gourab_Raina.png",
    imageAlt: "Portrait of Mr. Gourab Raina, President of SARIF",
    initials: "GR",
  },
  {
    id: "mohd-ishaq-geer",
    name: "Prof. (Dr.) Mohd Ishaq Geer",
    role: "Scientific Advisor Head",
    bio: "Academic guidance and scientific oversight for research initiatives.",
    imageAlt: "Prof. (Dr.) Mohd Ishaq Geer, Scientific Advisor Head",
    initials: "IG",
  },
  {
    id: "suhail-ahmad",
    name: "Mr. Suhail Ahmad",
    role: "Director – IPR & Innovation",
    bio: "Leading IP awareness, innovation support and related academic programmes.",
    imageSrc: "/images/team/Suhail_Ahmad.png",
    imageAlt: "Portrait of Mr. Suhail Ahmad, Director – IPR & Innovation",
    initials: "SA",
  },
  {
    id: "shivam-malhotra",
    name: "Mr. Shivam Malhotra",
    role: "General Secretary",
    bio: "Coordinating organisational activities and ensuring effective execution.",
    imageSrc: "/images/team/Shivam_Malhotra.png",
    imageAlt: "Portrait of Mr. Shivam Malhotra, General Secretary",
    initials: "SM",
  },
  {
    id: "sukhbir-singh",
    name: "Mr. Sukhbir Singh",
    role: "Joint Secretary",
    bio: "Supporting operational coordination and member engagement.",
    imageSrc: "/images/team/Sukhbir_Singh.png",
    imageAlt: "Portrait of Mr. Sukhbir Singh, Joint Secretary",
    initials: "SS",
  },
  {
    id: "hardik-kumar",
    name: "Mr. Hardik Kumar",
    role: "Academic Events Coordinator",
    bio: "Planning and managing seminars, workshops, and academic events.",
    imageAlt: "Mr. Hardik Kumar, Academic Events Coordinator",
    initials: "HK",
  },
  {
    id: "arvind-kumar",
    name: "Mr. Arvind Kumar",
    role: "Professional Collaboration Coordinator",
    bio: "Facilitating academic and industry collaborations and strategic partnerships.",
    imageSrc: "/images/team/Arvind_Kumar.png",
    imageAlt:
      "Portrait of Mr. Arvind Kumar, Professional Collaboration Coordinator",
    initials: "AK",
  },
] as const;
