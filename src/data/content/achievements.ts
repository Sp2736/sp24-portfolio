import type { ContentEntry } from "../../domain";

export const ACHIEVEMENTS_CONTENT: readonly ContentEntry[] = [
  {
    id: "achievements-pending",
    kind: "achievement",
    title: "Hackathons & Milestones",
    availability: "pending",
    summary:
      "Verified hackathon and competition records will be added once owner-approved.",
  },
];
