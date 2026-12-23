export type MemoryPlaceCard = Readonly<{
  id: string;
  title: string;
  regionLabel: string;
  availability: "pending" | "available";
  caption: string;
  imageSrc?: string;
  imageAlt?: string;
}>;

/**
 * Curated place cards shown in the standalone Memories viewport (outside the
 * 24-hour routine timeline, with no 3D room model).
 *
 * All entries use honest "pending" placeholders until owner-approved
 * photographs, place names, and captions are supplied.
 */
export const MEMORY_PLACE_CARDS: readonly MemoryPlaceCard[] = Object.freeze([
  {
    id: "memory-place-01",
    title: "Place 01",
    regionLabel: "Location pending",
    availability: "pending",
    caption:
      "Photograph and short note will appear here once owner-approved media is supplied.",
  },
  {
    id: "memory-place-02",
    title: "Place 02",
    regionLabel: "Location pending",
    availability: "pending",
    caption:
      "Photograph and short note will appear here once owner-approved media is supplied.",
  },
  {
    id: "memory-place-03",
    title: "Place 03",
    regionLabel: "Location pending",
    availability: "pending",
    caption:
      "Photograph and short note will appear here once owner-approved media is supplied.",
  },
  {
    id: "memory-place-04",
    title: "Place 04",
    regionLabel: "Location pending",
    availability: "pending",
    caption:
      "Photograph and short note will appear here once owner-approved media is supplied.",
  },
  {
    id: "memory-place-05",
    title: "Place 05",
    regionLabel: "Location pending",
    availability: "pending",
    caption:
      "Photograph and short note will appear here once owner-approved media is supplied.",
  },
  {
    id: "memory-place-06",
    title: "Place 06",
    regionLabel: "Location pending",
    availability: "pending",
    caption:
      "Photograph and short note will appear here once owner-approved media is supplied.",
  },
]);
