import type { ContentEntry } from "../../domain";

export const PROFESSIONAL_CONTENT: readonly ContentEntry[] = [
  {
    id: "professional-portfolio-link",
    kind: "external-link",
    title: "Professional Portfolio",
    availability: "available",
    summary:
      "Full professional work, experience, and case studies live on the dedicated professional portfolio.",
    destination: {
      label: "Open professional portfolio",
      href: "https://swayam-patel-v1.vercel.app/",
      kind: "portfolio",
    },
    evidence: {
      source: "repository",
      reference: "README.md",
    },
  },
  {
    id: "experience-pending",
    kind: "experience",
    title: "Work Experience Overview",
    availability: "pending",
    summary:
      "Concise role summary pending owner-approved disclosure details.",
  },
];
