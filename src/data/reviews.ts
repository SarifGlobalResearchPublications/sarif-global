export interface SatisfiedMetric {
  readonly id: string;
  readonly value: number;
  readonly suffix: string;
  readonly label: string;
  readonly detail: string;
}

export interface ScholarReview {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly discipline: string;
  readonly rating: number;
  readonly quote: string;
  readonly outcome?: string;
}

export interface LinkedInEmbedPost {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly summary: string;
  readonly src: string;
  readonly height: number;
}

export const SATISFIED_METRICS: readonly SatisfiedMetric[] = [
  {
    id: "scholars-mentored",
    value: 500,
    suffix: "+",
    label: "Satisfied Scholars & Researchers",
    detail: "Doctoral candidates, faculty, and independent investigators guided across disciplines.",
  },
  {
    id: "publications-supported",
    value: 150,
    suffix: "+",
    label: "Manuscripts & Publications Guided",
    detail: "Structured scientific writing, peer-review readiness, and journal submission support.",
  },
  {
    id: "satisfaction-rate",
    value: 98,
    suffix: "%",
    label: "Scholar Satisfaction Rate",
    detail: "Consistent positive feedback across mentorship cohorts, editing, and IPR advisory.",
  },
  {
    id: "workshops-conducted",
    value: 40,
    suffix: "+",
    label: "Seminars, Webinars & IPR Clinics",
    detail: "Interactive academic sessions on research methodology, analytics, and patent filing.",
  },
] as const;

export const SCHOLAR_REVIEWS: readonly ScholarReview[] = [
  {
    id: "review-1",
    name: "Dr. Farooq Ahmad",
    role: "Assistant Professor",
    discipline: "Life Sciences & Biotechnology",
    rating: 5,
    quote:
      "SARIF transformed how our research group approached manuscript structuring and journal selection. Their editorial precision and ethical guidance helped us move from draft to peer-reviewed publication with confidence.",
    outcome: "Scopus-Indexed Publication",
  },
  {
    id: "review-2",
    name: "Amina Bashir",
    role: "PhD Research Scholar",
    discipline: "Pharmaceutical Sciences",
    rating: 5,
    quote:
      "The data analytics and statistical interpretation mentorship at SARIF clarified complex methodology hurdles in my doctoral thesis. Every session was structured, patient, and deeply academic.",
    outcome: "Doctoral Thesis & Data Modelling",
  },
  {
    id: "review-3",
    name: "Er. Bilal Rasool",
    role: "Innovation Lead & Researcher",
    discipline: "Applied Engineering & IPR",
    rating: 5,
    quote:
      "From prior-art understanding to structuring our patent disclosure, SARIF's Intellectual Property awareness programme bridged the gap between laboratory innovation and formal protection.",
    outcome: "IPR & Patent Filing Readiness",
  },
  {
    id: "review-4",
    name: "Dr. Mehak Sharma",
    role: "Postdoctoral Fellow",
    discipline: "Social Sciences & Public Policy",
    rating: 5,
    quote:
      "What sets SARIF apart is its multidisciplinary community. Their workshops and collaborative forums connected me with co-researchers and elevated the rigour of our systematic review.",
    outcome: "Multidisciplinary Research Grant",
  },
  {
    id: "review-5",
    name: "Prof. Tariq Mahmood",
    role: "Senior Academic Advisor",
    discipline: "Environmental & Earth Sciences",
    rating: 5,
    quote:
      "SARIF brings rare institutional discipline to independent and university-affiliated scholars alike. Their peer-review preparation and technical editing consistently meet international journal benchmarks.",
    outcome: "High-Impact Journal Acceptance",
  },
  {
    id: "review-6",
    name: "Sanaullah Dar",
    role: "M.Tech & Innovation Scholar",
    discipline: "Computer Science & Data Analytics",
    rating: 5,
    quote:
      "From statistical validation to visual storytelling of our experimental results, SARIF's research software clinics gave our team clarity, speed, and publication-ready confidence.",
    outcome: "IEEE Conference & Patent Filing",
  },
] as const;

export const LINKEDIN_POSTS: readonly LinkedInEmbedPost[] = [
  {
    id: "li-7531952862495617024",
    title: "Scholarly Research & Publication Milestone",
    category: "Research Update",
    summary:
      "Celebrating another peer-reviewed research milestone achieved through structured mentorship, rigorous literature synthesis, and collaborative editorial review at SARIF.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7531952862495617024",
    height: 772,
  },
  {
    id: "li-7526977371355287554",
    title: "Academic Mentorship & Community Highlight",
    category: "Mentorship",
    summary:
      "Reflections from our ongoing academic mentorship cohorts supporting doctoral candidates, early-career faculty, and independent researchers across India and beyond.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7526977371355287554",
    height: 835,
  },
  {
    id: "li-7526088507560353793",
    title: "In-Depth Research & Innovation Feature",
    category: "Featured Post",
    summary:
      "A comprehensive look at how multidisciplinary collaboration, ethical scholarship, and structured methodology drive high-impact academic publications and institutional growth.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7526088507560353793",
    height: 1927,
  },
  {
    id: "li-7521135296730800128",
    title: "Scientific Writing & Editorial Excellence",
    category: "Scientific Writing",
    summary:
      "Key insights on structuring IMRaD manuscripts, addressing reviewer comments effectively, and maintaining clarity and precision in academic communication.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7521135296730800128",
    height: 919,
  },
  {
    id: "li-7521068145558593536",
    title: "Scholarly Collaboration & Outreach",
    category: "Collaboration",
    summary:
      "Building bridges between researchers, universities, and industry innovators to foster joint studies, symposiums, and shared scholarly resources.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7521068145558593536",
    height: 588,
  },
  {
    id: "li-7514934256284946432",
    title: "Research Community Announcement",
    category: "Announcement",
    summary:
      "Important updates for SARIF members and scholars regarding upcoming research clinics, manuscript review windows, and collaborative fellowship opportunities.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7514934256284946432",
    height: 657,
  },
  {
    id: "li-7508587672534421504",
    title: "Academic Workshop & Training Insights",
    category: "Workshop",
    summary:
      "Highlights from our hands-on academic training sessions covering quantitative data analytics, research software tools, and reproducible scientific workflows.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7508587672534421504",
    height: 667,
  },
  {
    id: "li-7504928000803713024",
    title: "Research Impact & Scholarly Dialogue",
    category: "UGC Spotlight",
    summary:
      "Engaging perspectives from our scholarly network on research integrity, peer-review standards, and translating academic findings into measurable societal impact.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7504928000803713024",
    height: 667,
  },
  {
    id: "li-7503368457845891072",
    title: "IPR & Innovation Awareness Initiative",
    category: "IPR & Innovation",
    summary:
      "Empowering inventors and researchers with practical guidance on prior-art searches, patentability evaluation, copyright protection, and IP commercialization.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7503368457845891072",
    height: 646,
  },
  {
    id: "li-7501684075460620289",
    title: "Global Research Publications & SARIF",
    category: "Community",
    summary:
      "Connect, Create, Protect, Publish, Progress — advancing multidisciplinary scholarship through ethical research support and global academic networking.",
    src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7501684075460620289",
    height: 535,
  },
] as const;
