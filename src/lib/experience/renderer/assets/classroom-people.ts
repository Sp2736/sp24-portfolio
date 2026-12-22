import {
  CLASSROOM_SEAT_SLOTS,
  getClassroomSeatSlotById,
} from "./classroom-layout";

export type StudentActivity = "W" | "L" | "R" | "Q" | "D";

export type StudentSpec = Readonly<{
  actorId: string;
  slotId: string;
  activity: StudentActivity;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trouserColor: string;
  phaseOffsetSec: number;
  discussTowardZ?: 1 | -1;
}>;

const SKIN_TONES = ["#C99B78", "#B78362", "#D2A986", "#AE7A58", "#BA8664", "#D3A987"];
const HAIR_TONES = ["#1F1B1A", "#2A201B", "#1A1615", "#241D1B"];
const SHIRT_TONES = [
  "#33455D", // navy
  "#718A9B", // denim
  "#353940", // charcoal
  "#7B4B48", // warm maroon
  "#777F82", // slate grey
  "#D6CFC3", // off-white
  "#727B5C", // muted olive
  "#AF6953", // subdued rust
];
const TROUSER_TONES = ["#2A2E35", "#31363E", "#2C3036", "#35373C"];

/**
 * Exact deterministic occupancy plan from room-classroom.md Section 7.1:
 * R1: L (W, L) | C (Q, W) | R (L, E)
 * R2: L (L, R) | C (W, L) | R (D, D)
 * R3: L (W, L) | C (R, W) | R (W, E)
 * R4: L (L, E) | C (W, L) | R (R, E)
 *
 * Counts: W=7, L=7, R=3, Q=1, D=2, E=4 (20 seated students + 1 lecturer).
 */
const OCCUPANCY_PLAN: readonly Readonly<{
  slotId: string;
  activity: StudentActivity;
  discussTowardZ?: 1 | -1;
}>[] = Object.freeze([
  // R1
  { slotId: "R1-L-a", activity: "W" },
  { slotId: "R1-L-b", activity: "L" },
  { slotId: "R1-C-a", activity: "Q" },
  { slotId: "R1-C-b", activity: "W" },
  { slotId: "R1-R-a", activity: "L" },
  // R1-R-b empty
  // R2
  { slotId: "R2-L-a", activity: "L" },
  { slotId: "R2-L-b", activity: "R" },
  { slotId: "R2-C-a", activity: "W" },
  { slotId: "R2-C-b", activity: "L" },
  { slotId: "R2-R-a", activity: "D", discussTowardZ: 1 },
  { slotId: "R2-R-b", activity: "D", discussTowardZ: -1 },
  // R3
  { slotId: "R3-L-a", activity: "W" },
  { slotId: "R3-L-b", activity: "L" },
  { slotId: "R3-C-a", activity: "R" },
  { slotId: "R3-C-b", activity: "W" },
  { slotId: "R3-R-a", activity: "W" },
  // R3-R-b empty
  // R4
  { slotId: "R4-L-a", activity: "L" },
  // R4-L-b empty
  { slotId: "R4-C-a", activity: "W" },
  { slotId: "R4-C-b", activity: "L" },
  { slotId: "R4-R-a", activity: "R" },
  // R4-R-b empty
]);

export const CLASSROOM_STUDENTS: readonly StudentSpec[] = Object.freeze(
  OCCUPANCY_PLAN.map((entry, idx) =>
    Object.freeze({
      actorId: `college-${entry.slotId.toLowerCase()}`,
      slotId: entry.slotId,
      activity: entry.activity,
      skinColor: SKIN_TONES[idx % SKIN_TONES.length],
      hairColor: HAIR_TONES[idx % HAIR_TONES.length],
      shirtColor: SHIRT_TONES[idx % SHIRT_TONES.length],
      trouserColor: TROUSER_TONES[idx % TROUSER_TONES.length],
      phaseOffsetSec: (idx * 1.37) % 9.0,
      discussTowardZ: entry.discussTowardZ,
    }),
  ),
);

export const CLASSROOM_LECTURER = Object.freeze({
  actorId: "college-lecturer",
  skinColor: "#C59470",
  hairColor: "#231E1C",
  shirtColor: "#46586B",
  trouserColor: "#272A30",
});

export function getStudentBySlotId(slotId: string): StudentSpec | undefined {
  return CLASSROOM_STUDENTS.find((s) => s.slotId === slotId);
}

export function validateClassroomPeople(): Readonly<{
  valid: boolean;
  occupiedCount: number;
  emptyCount: number;
  lecturerCount: number;
  counts: Readonly<Record<StudentActivity, number>>;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seenActors = new Set<string>();
  const seenSlots = new Set<string>();
  const counts: Record<StudentActivity, number> = {
    W: 0,
    L: 0,
    R: 0,
    Q: 0,
    D: 0,
  };

  for (const s of CLASSROOM_STUDENTS) {
    if (seenActors.has(s.actorId)) issues.push(`Duplicate actorId: ${s.actorId}`);
    if (seenSlots.has(s.slotId)) issues.push(`Duplicate slotId: ${s.slotId}`);
    if (!getClassroomSeatSlotById(s.slotId)) {
      issues.push(`Unknown slotId: ${s.slotId}`);
    }
    seenActors.add(s.actorId);
    seenSlots.add(s.slotId);
    counts[s.activity] += 1;
  }

  return Object.freeze({
    valid: issues.length === 0,
    occupiedCount: CLASSROOM_STUDENTS.length,
    emptyCount: CLASSROOM_SEAT_SLOTS.length - CLASSROOM_STUDENTS.length,
    lecturerCount: 1,
    counts: Object.freeze(counts),
    issues: Object.freeze(issues),
  });
}
