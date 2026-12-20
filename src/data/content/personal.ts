import type { ContentEntry } from "../../domain";

export const PERSONAL_CONTENT: readonly ContentEntry[] = [
  {
    id: "personal-intro",
    kind: "profile",
    title: "About Swayam",
    availability: "available",
    introduction:
      "An interactive portfolio organized around a representative day in my life—connecting academic work, engineering, reading, photography, fitness, and creative practice.",
    interests: [
      "Systems & software engineering",
      "Music & original compositions",
      "Photography & writing",
    ],
    evidence: {
      source: "repository",
      reference: "README.md",
    },
  },
  {
    id: "closing-contact",
    kind: "external-link",
    title: "Elsewhere & Contact",
    availability: "available",
    summary:
      "Public links for professional work and open-source repositories.",
    destination: {
      label: "GitHub (Sp2736)",
      href: "https://github.com/Sp2736",
      kind: "profile",
    },
    links: [
      {
        label: "Professional portfolio",
        href: "https://swayam-patel-v1.vercel.app/",
        kind: "portfolio",
      },
      {
        label: "GitHub",
        href: "https://github.com/Sp2736",
        kind: "profile",
      },
    ],
    evidence: {
      source: "repository",
      reference: "README.md",
    },
  },
];
