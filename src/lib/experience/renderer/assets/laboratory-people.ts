import { getLabStationSlotById, LAB_STATION_SLOTS } from "./laboratory-layout";

export type LabActivity = "T" | "R" | "N" | "D";

export type LabStudentSpec = Readonly<{
  actorId: string;
  slotId: string;
  activity: LabActivity;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trouserColor: string;
  phaseOffsetSec: number;
  discussTowardX?: 1 | -1;
}>;

const SKIN_TONES = [
  "#C99B78",
  "#B78362",
  "#D2A986",
  "#AE7A58",
  "#BA8664",
  "#D3A987",
];
const HAIR_TONES = ["#1F1B1A", "#2A201B", "#1A1615", "#241D1B"];
const SHIRT_TONES = [
  "#3D5066", // navy
  "#557B79", // muted teal
  "#363C40", // charcoal
  "#80505B", // muted maroon
  "#DDD3BC", // light cream
  "#778A95", // denim
  "#757B5C", // olive
  "#9EAFBB", // pale blue
];
const TROUSER_TONES = ["#2A2E35", "#31363E", "#2C3036", "#35373C"];

/**
 * Exact deterministic occupancy plan from room-laboratory.md Section 8.1:
 * F (far perimeter):   T, T, E, R, T
 * N (near perimeter):  T, E, T, N, R
 * I-a (far island):    T, R, E, N
 * I-b (near island):   D, D, T, E
 *
 * Counts: T=7, R=3, N=2, D=2, E=4 (14 occupied + 1 standing mentor).
 */
const OCCUPANCY_PLAN: readonly Readonly<{
  slotId: string;
  activity: LabActivity;
  discussTowardX?: 1 | -1;
}>[] = Object.freeze([
  // F
  { slotId: "F1", activity: "T" },
  { slotId: "F2", activity: "T" },
  // F3 empty
  { slotId: "F4", activity: "R" },
  { slotId: "F5", activity: "T" },
  // N
  { slotId: "N1", activity: "T" },
  // N2 empty
  { slotId: "N3", activity: "T" },
  { slotId: "N4", activity: "N" },
  { slotId: "N5", activity: "R" },
  // I-a
  { slotId: "I1a", activity: "T" },
  { slotId: "I2a", activity: "R" },
  // I3a empty
  { slotId: "I4a", activity: "N" },
  // I-b
  { slotId: "I1b", activity: "D", discussTowardX: 1 },
  { slotId: "I2b", activity: "D", discussTowardX: -1 },
  { slotId: "I3b", activity: "T" },
  // I4b empty
]);

export const LAB_STUDENTS: readonly LabStudentSpec[] = Object.freeze(
  OCCUPANCY_PLAN.map((entry, idx) =>
    Object.freeze({
      actorId: `lab-${entry.slotId.toLowerCase()}-actor`,
      slotId: entry.slotId,
      activity: entry.activity,
      skinColor: SKIN_TONES[idx % SKIN_TONES.length],
      hairColor: HAIR_TONES[idx % HAIR_TONES.length],
      shirtColor: SHIRT_TONES[idx % SHIRT_TONES.length],
      trouserColor: TROUSER_TONES[idx % TROUSER_TONES.length],
      phaseOffsetSec: (idx * 1.43) % 8.5,
      discussTowardX: entry.discussTowardX,
    }),
  ),
);

export const LAB_MENTOR = Object.freeze({
  actorId: "lab-mentor",
  skinColor: "#C1916D",
  hairColor: "#231E1C",
  shirtColor: "#425866",
  trouserColor: "#272A30",
});

export function getLabStudentBySlotId(
  slotId: string,
): LabStudentSpec | undefined {
  return LAB_STUDENTS.find((s) => s.slotId === slotId);
}

export function validateLaboratoryPeople(): Readonly<{
  valid: boolean;
  occupiedCount: number;
  emptyCount: number;
  mentorCount: number;
  counts: Readonly<Record<LabActivity, number>>;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seenActors = new Set<string>();
  const seenSlots = new Set<string>();
  const counts: Record<LabActivity, number> = { T: 0, R: 0, N: 0, D: 0 };

  for (const s of LAB_STUDENTS) {
    if (seenActors.has(s.actorId)) issues.push(`Duplicate actorId: ${s.actorId}`);
    if (seenSlots.has(s.slotId)) issues.push(`Duplicate slotId: ${s.slotId}`);
    if (!getLabStationSlotById(s.slotId)) {
      issues.push(`Unknown lab slotId: ${s.slotId}`);
    }
    seenActors.add(s.actorId);
    seenSlots.add(s.slotId);
    counts[s.activity] += 1;
  }

  return Object.freeze({
    valid: issues.length === 0,
    occupiedCount: LAB_STUDENTS.length,
    emptyCount: LAB_STATION_SLOTS.length - LAB_STUDENTS.length,
    mentorCount: 1,
    counts: Object.freeze(counts),
    issues: Object.freeze(issues),
  });
}
