export interface ServiceItem {
  readonly id: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly href: string;
}

export interface ServiceDetailBlock {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly points: readonly string[];
  readonly note?: string;
}

export const SERVICES: readonly ServiceItem[] = [
  {
    id: "research-support",
    titleLine1: "Research",
    titleLine2: "Support",
    imageSrc: "/images/about/research_support.png",
    imageAlt:
      "Academic research workspace with analytics laptop, stacked reference books, and SARIF mug",
    href: "/services#research-support",
  },
  {
    id: "scientific-writing",
    titleLine1: "Scientific",
    titleLine2: "Writing",
    imageSrc: "/images/about/Scientific_Writing.png",
    imageAlt:
      "Open research article manuscript with editorial pen, checklist, and laptop draft",
    href: "/services#scientific-writing",
  },
  {
    id: "intellectual-property",
    titleLine1: "Intellectual",
    titleLine2: "Property (IPR)",
    imageSrc: "/images/about/Intellectual_Property.png",
    imageAlt:
      "Glowing lightbulb under glass dome beside patent application, brass scales, and IPR books",
    href: "/services#intellectual-property",
  },
  {
    id: "data-analytics",
    titleLine1: "Data",
    titleLine2: "Analytics",
    imageSrc: "/images/about/Data_Analytics.png",
    imageAlt:
      "Data analytics charts on laptop screen and printed statistical reports on wooden desk",
    href: "/services#data-analytics",
  },
  {
    id: "academic-collaboration",
    titleLine1: "Academic",
    titleLine2: "Collaboration",
    imageSrc: "/images/about/Academic_collaborattion.png",
    imageAlt:
      "Scholars shaking hands over academic partnership books and SARIF mug in a meeting room",
    href: "/services#academic-collaboration",
  },
] as const;

export const RESEARCH_PLANNING_POINTS: readonly string[] = [
  "Research question refinement and objective formulation",
  "Protocol / synopsis structuring and methodology guidance",
  "Literature review strategy and evidence synthesis",
  "Original research manuscript development support",
  "Review article, systematic review and narrative review guidance",
  "Tables, figures, graphical frameworks and scientific presentation support",
  "Language editing, formatting and journal-readiness review",
] as const;

export const PUBLICATION_PREPAREDNESS = {
  title: "Publication Preparedness",
  description:
    "Support may include journal-scope matching, manuscript formatting, checklist-based quality review, cover-letter development, response-to-reviewer organization and submission-readiness guidance.",
  note: "Journal acceptance, indexing, editorial decisions and publication timelines remain entirely under the control of publishers and journals; no publication outcome is guaranteed.",
} as const;

export const RESEARCH_INTEGRITY = {
  title: "Research Integrity",
  description:
    "SARIF promotes appropriate authorship, accurate reporting, plagiarism avoidance, transparent use of analytical and writing tools, data integrity and compliance with applicable ethical and institutional requirements.",
  pillars: [
    "Appropriate authorship & ethical compliance",
    "Accurate reporting & data integrity",
    "Plagiarism avoidance & citation rigour",
    "Transparent use of analytical & writing tools",
  ],
} as const;

export const IPR_SUPPORT: ServiceDetailBlock = {
  id: "intellectual-property",
  eyebrow: "INTELLECTUAL PROPERTY SUPPORT",
  title: "Protecting Ideas & Innovation",
  subtitle:
    "Practical guidance for innovators, faculty, and researchers across copyright, design, and patent processes.",
  imageSrc: "/images/about/Intellectual_Property.png",
  imageAlt:
    "Glowing lightbulb under glass dome beside patent application, brass scales, and IPR books",
  points: [
    "Copyright registration guidance",
    "Indian design registration / publication support",
    "Patent landscape and prior-art orientation",
    "Utility patent drafting and filing support through appropriate professionals",
    "Patent publication and prosecution-stage coordination",
    "Innovation documentation and inventor-readiness guidance",
  ],
  note: "Patent registration/grant is subject to statutory examination and competent authority decisions; grant cannot be guaranteed.",
};

export const DATA_ANALYTICS_SUPPORT: ServiceDetailBlock = {
  id: "data-analytics",
  eyebrow: "DATA ANALYTICS & RESEARCH SOFTWARE",
  title: "Evidence-Based Statistical Analysis",
  subtitle:
    "Structured quantitative support and hands-on analytical training matched to study design and data type.",
  imageSrc: "/images/about/Data_Analytics.png",
  imageAlt:
    "Data analytics charts on laptop screen and printed statistical reports on wooden desk",
  points: [
    "SPSS-based descriptive and inferential analysis",
    "Data coding, cleaning and variable structuring",
    "Selection of appropriate statistical tests",
    "Normality, reliability and association testing",
    "Regression and multivariable analysis guidance",
    "Interpretation of outputs, tables and results reporting",
    "Workshops in research software and statistical reasoning",
  ],
  note: "Statistical support will be matched to the study design, research question and data type. Researchers remain responsible for source-data accuracy, ethical approvals and final scientific interpretation.",
};

export const COLLABORATION_SUPPORT: ServiceDetailBlock = {
  id: "academic-collaboration",
  eyebrow: "ACADEMIC COLLABORATION",
  title: "Multidisciplinary Networks & Programmes",
  subtitle:
    "Connecting faculty, researchers, students, clinicians, and industry experts through structured academic engagement.",
  imageSrc: "/images/about/Academic_collaborattion.png",
  imageAlt:
    "Scholars shaking hands over academic partnership books and SARIF mug in a meeting room",
  points: [
    "Seminars, webinars, conferences, workshops and expert interactions",
    "Collaborative academic activities with individual APTI members and subject experts",
    "Multidisciplinary mentoring and cross-institutional research exchange",
    "Joint educational initiatives and capacity-building programmes",
  ],
  note: "Formal institutional or association collaborations are represented only after mutual approval and appropriate authorization.",
};
