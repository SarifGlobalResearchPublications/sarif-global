export interface CertificateItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly credentialCode: string;
  readonly issuedTo: string;
  readonly dateLabel: string;
  readonly summary: string;
  readonly highlights: readonly string[];
}

export const CERTIFICATES: readonly CertificateItem[] = [
  {
    id: "cert-research-excellence",
    title: "Certificate of Research Excellence & Publication Mentorship",
    category: "Academic Research",
    credentialCode: "SARIF-CRE-2026-01",
    issuedTo: "Multidisciplinary Research Cohorts",
    dateLabel: "2026 Cohort",
    summary:
      "Awarded for completing structured research design, literature synthesis, and peer-reviewed manuscript preparation under SARIF mentorship.",
    highlights: ["Systematic Literature Review", "Journal Submission Readiness", "Publication Ethics"],
  },
  {
    id: "cert-scientific-writing",
    title: "Certificate in Scientific Writing & Editorial Mastery",
    category: "Scientific Communication",
    credentialCode: "SARIF-CSW-2026-02",
    issuedTo: "Scholars & Faculty Participants",
    dateLabel: "2026 Cohort",
    summary:
      "Recognizes proficiency in IMRaD manuscript architecture, technical clarity, citation standards, and reviewer response drafting.",
    highlights: ["IMRaD Structuring", "Academic Copyediting", "Peer-Review Rebuttal"],
  },
  {
    id: "cert-ipr-innovation",
    title: "Certificate in Intellectual Property Rights (IPR) & Patent Filing",
    category: "Innovation & IP",
    credentialCode: "SARIF-IPR-2026-03",
    issuedTo: "Innovators & Principal Investigators",
    dateLabel: "2026 Cohort",
    summary:
      "Certifies foundational competence in prior-art searching, patentability assessment, copyright protection, and innovation commercialization.",
    highlights: ["Prior-Art Search", "Patent Drafting Basics", "IP Protection Strategy"],
  },
  {
    id: "cert-data-analytics",
    title: "Certificate in Data Analytics & Quantitative Research Software",
    category: "Data Science & Stats",
    credentialCode: "SARIF-CDA-2026-04",
    issuedTo: "Doctoral & Postgraduate Researchers",
    dateLabel: "2026 Cohort",
    summary:
      "Validates applied skills in statistical hypothesis testing, multivariate modelling, and reproducible research visualization.",
    highlights: ["Statistical Modelling", "Reproducible Workflows", "Data Visualization"],
  },
  {
    id: "cert-symposium-fellow",
    title: "Certificate of Academic Collaboration & Symposium Presentation",
    category: "Institutional Forum",
    credentialCode: "SARIF-ACS-2026-05",
    issuedTo: "Symposium Presenters & Fellows",
    dateLabel: "2026 Cohort",
    summary:
      "Presented to researchers contributing original scholarly papers, keynote dialogues, and cross-institutional panel collaborations.",
    highlights: ["Oral Paper Presentation", "Cross-Disciplinary Panel", "Scholarly Networking"],
  },
  {
    id: "cert-ethical-review",
    title: "Certificate of Research Integrity & Ethical Peer Review",
    category: "Research Governance",
    credentialCode: "SARIF-RIR-2026-06",
    issuedTo: "Editorial & Review Associates",
    dateLabel: "2026 Cohort",
    summary:
      "Affirms adherence to international publication ethics, plagiarism-free scholarship, and transparent data stewardship.",
    highlights: ["COPE-Aligned Ethics", "Data Integrity", "Transparent Peer Review"],
  },
] as const;
