import type { ContentEntry } from "../../domain";

export const READING_CONTENT: readonly ContentEntry[] = [
  {
    id: "reading-pending",
    kind: "book",
    title: "Reading Collection",
    availability: "pending",
    summary:
      "Selected books and reading notes will be added once owner-supplied.",
  },
  {
    id: "certifications-pending",
    kind: "certification",
    title: "Courses & Certifications",
    availability: "pending",
    summary:
      "Verified courses and certification links will be added once owner-supplied.",
  },
];
