import type { ContentEntry } from "../../domain";

export const CREATIVE_CONTENT: readonly ContentEntry[] = [
  {
    id: "creative-writing-pending",
    kind: "writing",
    title: "Poems & Reflections",
    availability: "pending",
    summary:
      "Selected poems, essays, and reflections will be added once owner-supplied.",
  },
  {
    id: "creative-composition-pending",
    kind: "composition",
    title: "Original Compositions",
    availability: "pending",
    summary:
      "Original recordings will be added once owner-supplied audio files are cleared.",
  },
];
