import type { Vec3 } from "../../../../domain";
import {
  LABORATORY_INTERIOR_ENVELOPE,
  LABORATORY_NORMALIZED_HULL,
} from "../room/laboratory-profile";

export type LabBankId = "F" | "N" | "I-a" | "I-b";

export type LabStationSlot = Readonly<{
  slotId: string;
  bankId: LabBankId;
  /** Local desktop center on X, floor Y=0, desktop centerline Z */
  deskCenter: Vec3;
  /** Local chair center on floor Y=0 */
  chairPosition: Vec3;
  /**
   * Yaw rotation (radians around Y) so a station built in local space with
   * monitor at -Z facing +Z (toward seated actor at +Z looking -Z) aligns cleanly.
   * - `0`: monitor at -Z, actor sits at +Z looking -Z (Far wall bank F, Island side I-b)
   * - `Math.PI`: monitor at +Z, actor sits at -Z looking +Z (Near wall bank N, Island side I-a)
   */
  yawRad: number;
  /** Direction vector in room-local XZ from chair toward monitor */
  lookDirZ: -1 | 1;
}>;

export const LAB_PERIMETER_X: readonly number[] = Object.freeze([
  -2.25, -1.1, 0.05, 1.2, 2.35,
]);

export const LAB_ISLAND_X: readonly number[] = Object.freeze([
  -1.6, -0.42, 0.76, 1.94,
]);

export const LAB_BENCH_SPECS = Object.freeze({
  far: Object.freeze({
    id: "lab-bench-far",
    minX: -2.825,
    maxX: 2.925,
    centerZ: -3.21,
    depthZ: 0.68,
    topY: 0.75,
    thickness: 0.032,
  }),
  near: Object.freeze({
    id: "lab-bench-near",
    minX: -2.825,
    maxX: 2.925,
    centerZ: 3.21,
    depthZ: 0.68,
    topY: 0.75,
    thickness: 0.032,
  }),
  island: Object.freeze({
    id: "lab-bench-island",
    minX: -2.19,
    maxX: 2.53,
    centerZ: 0.0,
    depthZ: 1.28,
    topY: 0.75,
    thickness: 0.032,
  }),
});

export const LAB_CHAIR_BASE_RADIUS = 0.32;
export const LAB_CHAIR_SEAT_TOP_Y = 0.47;

/**
 * Exact theoretical clear aisle widths between chair 5-star caster envelopes:
 * Far chair at Z = -2.53 -> inner edge -2.21
 * Island-a chair at Z = -0.99 -> outer edge -1.31
 * Clear aisle A = 0.90 m (and symmetrically Clear aisle B = 0.90 m).
 */
export const LAB_AISLE_A_WIDTH_Z = -1.31 - -2.21;
export const LAB_AISLE_B_WIDTH_Z = 2.21 - 1.31;

export const LAB_INSTRUCTOR_DESK_POS: Vec3 = Object.freeze([-3.28, 0, -0.75]);
export const LAB_INSTRUCTOR_CHAIR_POS: Vec3 = Object.freeze([-3.87, 0, -0.75]);
export const LAB_MENTOR_POSITION: Vec3 = Object.freeze([-3.25, 0, 1.65]);

export const LAB_FAN_POSITIONS: readonly Vec3[] = Object.freeze([
  Object.freeze([-2.1, 2.88, -2.82]) as Vec3,
  Object.freeze([0.05, 2.88, -2.82]) as Vec3,
  Object.freeze([2.2, 2.88, -2.82]) as Vec3,
]);

export const LAB_TUBE_X_POSITIONS: readonly number[] = Object.freeze([
  -2.9, -0.95, 1.05, 3.0,
]);

export const LAB_PROJECTOR_POSITION: Vec3 = Object.freeze([0.0, 2.94, 0.0]);

export const LAB_STATION_SLOTS: readonly LabStationSlot[] = Object.freeze([
  // Far perimeter F1..F5 (monitor near wall -Z, actor sits at +Z looking -Z)
  ...LAB_PERIMETER_X.map(
    (x, i): LabStationSlot =>
      Object.freeze({
        slotId: `F${i + 1}`,
        bankId: "F",
        deskCenter: Object.freeze([x, 0, -3.21]) as Vec3,
        chairPosition: Object.freeze([x, 0, -2.53]) as Vec3,
        yawRad: 0,
        lookDirZ: -1,
      }),
  ),
  // Near perimeter N1..N5 (monitor near cutaway +Z, actor sits at -Z looking +Z)
  ...LAB_PERIMETER_X.map(
    (x, i): LabStationSlot =>
      Object.freeze({
        slotId: `N${i + 1}`,
        bankId: "N",
        deskCenter: Object.freeze([x, 0, 3.21]) as Vec3,
        chairPosition: Object.freeze([x, 0, 2.53]) as Vec3,
        yawRad: Math.PI,
        lookDirZ: 1,
      }),
  ),
  // Central island far side I1a..I4a (monitor near spine -Z=0, actor at Z=-0.99 looking +Z)
  ...LAB_ISLAND_X.map(
    (x, i): LabStationSlot =>
      Object.freeze({
        slotId: `I${i + 1}a`,
        bankId: "I-a",
        deskCenter: Object.freeze([x, 0, -0.32]) as Vec3,
        chairPosition: Object.freeze([x, 0, -0.99]) as Vec3,
        yawRad: Math.PI,
        lookDirZ: 1,
      }),
  ),
  // Central island near side I1b..I4b (monitor near spine +Z=0, actor at Z=+0.99 looking -Z)
  ...LAB_ISLAND_X.map(
    (x, i): LabStationSlot =>
      Object.freeze({
        slotId: `I${i + 1}b`,
        bankId: "I-b",
        deskCenter: Object.freeze([x, 0, 0.32]) as Vec3,
        chairPosition: Object.freeze([x, 0, 0.99]) as Vec3,
        yawRad: 0,
        lookDirZ: -1,
      }),
  ),
]);

export function getLabStationSlotById(
  slotId: string,
): LabStationSlot | undefined {
  return LAB_STATION_SLOTS.find((s) => s.slotId === slotId);
}

export function validateLaboratoryLayout(): Readonly<{
  valid: boolean;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  if (LAB_STATION_SLOTS.length !== 18) {
    issues.push(`Expected 18 lab slots, found ${LAB_STATION_SLOTS.length}.`);
  }
  if (LAB_AISLE_A_WIDTH_Z < 0.85 || LAB_AISLE_B_WIDTH_Z < 0.85) {
    issues.push("Lab clear aisle width fell below 0.85 m.");
  }
  if (
    LABORATORY_NORMALIZED_HULL.widthX > 5.2 ||
    LABORATORY_NORMALIZED_HULL.depthZ > 4.0 ||
    LABORATORY_NORMALIZED_HULL.heightY > 2.75
  ) {
    issues.push("Normalized lab hull exceeds shared 5.20 x 4.00 x 2.75 m plinth.");
  }

  const seen = new Set<string>();
  const env = LABORATORY_INTERIOR_ENVELOPE;
  for (const slot of LAB_STATION_SLOTS) {
    if (seen.has(slot.slotId)) {
      issues.push(`Duplicate lab slotId: ${slot.slotId}`);
    }
    seen.add(slot.slotId);
    if (
      slot.chairPosition[0] - LAB_CHAIR_BASE_RADIUS < env.min[0] ||
      slot.chairPosition[0] + LAB_CHAIR_BASE_RADIUS > env.max[0]
    ) {
      issues.push(`Chair at ${slot.slotId} exceeds longitudinal interior bounds.`);
    }
    if (
      slot.chairPosition[2] - LAB_CHAIR_BASE_RADIUS < env.min[2] ||
      slot.chairPosition[2] + LAB_CHAIR_BASE_RADIUS > env.max[2]
    ) {
      issues.push(`Chair at ${slot.slotId} exceeds lateral interior bounds.`);
    }
  }

  if (LAB_INSTRUCTOR_CHAIR_POS[0] - LAB_CHAIR_BASE_RADIUS < env.min[0]) {
    issues.push("Instructor chair clips teaching wall.");
  }

  // Island back-to-back monitor shells stay separated across central spine Z=0
  const islandMonitorOffsetFromDesk = 0.16; // desk at ±0.32 -> monitor center at ±0.16
  if (islandMonitorOffsetFromDesk * 2 < 0.2) {
    issues.push("Island back-to-back monitors lack spine clearance.");
  }

  return Object.freeze({
    valid: issues.length === 0,
    issues: Object.freeze(issues),
  });
}
