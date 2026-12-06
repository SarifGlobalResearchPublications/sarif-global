export interface KeyActivityItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly iconName:
    | "users"
    | "monitor"
    | "presentation"
    | "graduation"
    | "message"
    | "trending";
}

export const KEY_ACTIVITIES: readonly KeyActivityItem[] = [
  {
    id: "seminars",
    title: "Seminars",
    description:
      "Thematic sessions by experts on current academic and research topics.",
    iconName: "users",
  },
  {
    id: "webinars",
    title: "Webinars",
    description:
      "Online knowledge-sharing sessions to reach a wider academic community.",
    iconName: "monitor",
  },
  {
    id: "conferences",
    title: "Conferences",
    description:
      "Multi-disciplinary platforms for presenting research and fostering collaboration.",
    iconName: "presentation",
  },
  {
    id: "workshops",
    title: "Workshops",
    description:
      "Hands-on training on research methods, scientific writing, data analysis and more.",
    iconName: "graduation",
  },
  {
    id: "expert-interactions",
    title: "Expert Interactions",
    description:
      "Focused discussions with academicians, industry experts and subject specialists.",
    iconName: "message",
  },
  {
    id: "capacity-building",
    title: "Capacity Building",
    description:
      "Programmes to strengthen research, publication and innovation skills.",
    iconName: "trending",
  },
] as const;

export const PROGRAMME_OUTCOMES: readonly string[] = [
  "Enhanced research and publication skills",
  "Greater awareness on Intellectual Property (IPR)",
  "Stronger academic and industry collaboration",
  "Practical exposure to data analysis and evidence-based research",
  "A growing network of researchers, academicians and innovators",
] as const;
