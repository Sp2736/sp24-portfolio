import { COACH_SEAT_SLOTS, getSeatSlotById } from "./commute-seat-layout";

export type PassengerActivity =
  | "sleeping"
  | "music"
  | "reading"
  | "talking"
  | "kneeling-back";

export type PassengerGroupId = "group-a" | "group-b";

export type PassengerSpec = Readonly<{
  actorId: string;
  slotId: string;
  activity: PassengerActivity;
  groupId?: PassengerGroupId;
  facingTargetSlotId?: string;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trouserColor: string;
  phaseOffsetSec: number;
}>;

/**
 * Deterministic 13-occupied / 3-empty seating plan from room-commute.md Section 7.3:
 * - R1 front: LW Sleeping | LA Music | RA Kneeling backward (Group A) | RW Empty
 * - R2:       LW Reading  | LA Kneeling backward (Group B) | RA Talking (A) | RW Talking (A)
 * - R3:       LW Talking (B) | LA Talking (B) | RA Sleeping | RW Music
 * - R4 rear:  LW Empty    | LA Reading | RA Sleeping | RW Empty
 *
 * Totals: 3 sleepers, 2 music listeners, 2 readers, 6 conversational participants
 * (including 2 backwards-kneeling figures facing occupied adjacent rearward rows).
 */
export const COMMUTE_PASSENGERS: readonly PassengerSpec[] = Object.freeze([
  // R1 (front)
  Object.freeze({
    actorId: "pax-r1-lw",
    slotId: "R1-LW",
    activity: "sleeping",
    skinColor: "#C99B78",
    hairColor: "#1F1B1A",
    shirtColor: "#4F6474",
    trouserColor: "#2C3038",
    phaseOffsetSec: 0.4,
  }),
  Object.freeze({
    actorId: "pax-r1-la",
    slotId: "R1-LA",
    activity: "music",
    skinColor: "#B78362",
    hairColor: "#2A201B",
    shirtColor: "#C8A677",
    trouserColor: "#31353B",
    phaseOffsetSec: 1.6,
  }),
  Object.freeze({
    actorId: "pax-r1-ra",
    slotId: "R1-RA",
    activity: "kneeling-back",
    groupId: "group-a",
    facingTargetSlotId: "R2-RA",
    skinColor: "#D2A986",
    hairColor: "#241D1B",
    shirtColor: "#7F4D47",
    trouserColor: "#2A2D34",
    phaseOffsetSec: 0.2,
  }),

  // R2
  Object.freeze({
    actorId: "pax-r2-lw",
    slotId: "R2-LW",
    activity: "reading",
    skinColor: "#B57F5C",
    hairColor: "#1C1817",
    shirtColor: "#5E6E5D",
    trouserColor: "#2D2E33",
    phaseOffsetSec: 0.0,
  }),
  Object.freeze({
    actorId: "pax-r2-la",
    slotId: "R2-LA",
    activity: "kneeling-back",
    groupId: "group-b",
    facingTargetSlotId: "R3-LA",
    skinColor: "#CC9C78",
    hairColor: "#231B19",
    shirtColor: "#4C5D6F",
    trouserColor: "#2B2E36",
    phaseOffsetSec: 2.3,
  }),
  Object.freeze({
    actorId: "pax-r2-ra",
    slotId: "R2-RA",
    activity: "talking",
    groupId: "group-a",
    facingTargetSlotId: "R1-RA",
    skinColor: "#AE7A58",
    hairColor: "#1D1918",
    shirtColor: "#9B8A71",
    trouserColor: "#33363C",
    phaseOffsetSec: 0.5,
  }),
  Object.freeze({
    actorId: "pax-r2-rw",
    slotId: "R2-RW",
    activity: "talking",
    groupId: "group-a",
    facingTargetSlotId: "R1-RA",
    skinColor: "#CFA17E",
    hairColor: "#2A211D",
    shirtColor: "#6B5E72",
    trouserColor: "#292D33",
    phaseOffsetSec: 0.8,
  }),

  // R3
  Object.freeze({
    actorId: "pax-r3-lw",
    slotId: "R3-LW",
    activity: "talking",
    groupId: "group-b",
    facingTargetSlotId: "R2-LA",
    skinColor: "#BA8664",
    hairColor: "#1F1A18",
    shirtColor: "#8A654D",
    trouserColor: "#2D3037",
    phaseOffsetSec: 2.5,
  }),
  Object.freeze({
    actorId: "pax-r3-la",
    slotId: "R3-LA",
    activity: "talking",
    groupId: "group-b",
    facingTargetSlotId: "R2-LA",
    skinColor: "#D3A987",
    hairColor: "#241D1A",
    shirtColor: "#506469",
    trouserColor: "#2C3036",
    phaseOffsetSec: 2.7,
  }),
  Object.freeze({
    actorId: "pax-r3-ra",
    slotId: "R3-RA",
    activity: "sleeping",
    skinColor: "#B88563",
    hairColor: "#1A1615",
    shirtColor: "#6C7263",
    trouserColor: "#2B2D32",
    phaseOffsetSec: 3.1,
  }),
  Object.freeze({
    actorId: "pax-r3-rw",
    slotId: "R3-RW",
    activity: "music",
    skinColor: "#CA9C79",
    hairColor: "#251E1C",
    shirtColor: "#87575E",
    trouserColor: "#2B2E35",
    phaseOffsetSec: 4.1,
  }),

  // R4 (rear)
  Object.freeze({
    actorId: "pax-r4-la",
    slotId: "R4-LA",
    activity: "reading",
    skinColor: "#B27D5B",
    hairColor: "#1D1817",
    shirtColor: "#756E66",
    trouserColor: "#292D34",
    phaseOffsetSec: 0.0,
  }),
  Object.freeze({
    actorId: "pax-r4-ra",
    slotId: "R4-RA",
    activity: "sleeping",
    skinColor: "#CFA17E",
    hairColor: "#231B19",
    shirtColor: "#525D6B",
    trouserColor: "#2B2E35",
    phaseOffsetSec: 1.9,
  }),
]);

export function getPassengerBySlotId(
  slotId: string,
): PassengerSpec | undefined {
  return COMMUTE_PASSENGERS.find((p) => p.slotId === slotId);
}

export function validatePassengerManifest(): Readonly<{
  valid: boolean;
  occupiedCount: number;
  emptyCount: number;
  counts: Readonly<Record<PassengerActivity, number>>;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seenActors = new Set<string>();
  const seenSlots = new Set<string>();
  const counts: Record<PassengerActivity, number> = {
    sleeping: 0,
    music: 0,
    reading: 0,
    talking: 0,
    "kneeling-back": 0,
  };

  for (const p of COMMUTE_PASSENGERS) {
    if (seenActors.has(p.actorId)) issues.push(`Duplicate actorId: ${p.actorId}`);
    if (seenSlots.has(p.slotId)) issues.push(`Duplicate occupied slotId: ${p.slotId}`);
    seenActors.add(p.actorId);
    seenSlots.add(p.slotId);
    counts[p.activity] += 1;

    const slot = getSeatSlotById(p.slotId);
    if (!slot) {
      issues.push(`Actor ${p.actorId} references unknown slot ${p.slotId}`);
      continue;
    }

    if (p.activity === "kneeling-back") {
      if (!p.facingTargetSlotId) {
        issues.push(`Kneeling actor ${p.actorId} missing facingTargetSlotId`);
        continue;
      }
      const targetSlot = getSeatSlotById(p.facingTargetSlotId);
      const targetPax = getPassengerBySlotId(p.facingTargetSlotId);
      if (!targetSlot || !targetPax) {
        issues.push(`Kneeling actor ${p.actorId} targets empty/unknown slot ${p.facingTargetSlotId}`);
      } else {
        if (targetSlot.rowIndex !== slot.rowIndex + 1) {
          issues.push(`Kneeling actor ${p.actorId} must face immediate rearward row.`);
        }
        if (targetSlot.bank !== slot.bank) {
          issues.push(`Kneeling actor ${p.actorId} must face same bank.`);
        }
      }
    }
  }

  return Object.freeze({
    valid: issues.length === 0,
    occupiedCount: COMMUTE_PASSENGERS.length,
    emptyCount: COACH_SEAT_SLOTS.length - COMMUTE_PASSENGERS.length,
    counts: Object.freeze(counts),
    issues: Object.freeze(issues),
  });
}
