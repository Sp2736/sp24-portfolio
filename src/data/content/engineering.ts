import type { ContentEntry } from "../../domain";

export const ENGINEERING_CONTENT: readonly ContentEntry[] = [
  {
    id: "engineering-github",
    kind: "repository",
    title: "GitHub Profile",
    availability: "available",
    summary: "Public repositories, experiments, and open-source work.",
    repositoryLink: {
      label: "github.com/Sp2736",
      href: "https://github.com/Sp2736",
      kind: "profile",
    },
    evidence: {
      source: "repository",
      reference: "README.md",
    },
  },
  {
    id: "engineering-leetcode-pending",
    kind: "metric",
    title: "LeetCode Practice",
    availability: "pending",
    summary:
      "Coding practice snapshot will be displayed once a verified snapshot is supplied.",
  },
];
