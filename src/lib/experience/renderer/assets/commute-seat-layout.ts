import type { Vec3 } from "../../../../domain";
import { COMMUTE_PROFILE_SPEC } from "../room/commute-profile";

export type CoachRowId = "R1" | "R2" | "R3" | "R4";
export type CoachSeatColumn = "LW" | "LA" | "RA" | "RW";
export type CoachBank = "far" | "near";

export type CoachSeatSlot = Readonly<{
  slotId: string;
  rowId: CoachRowId;
  rowIndex: number; // 0 = front (R1), 3 = rear (R4)
  column: CoachSeatColumn;
  bank: CoachBank;
  position: Vec3; // seat floor anchor (facing +X after +PI/2 yaw)
}>;

export const COACH_SEAT_ENVELOPE = Object.freeze({
  widthLateralZ: 0.43,
  depthLongitudinalX: 0.63,
  heightY: 1.38,
  cushionTopY: 0.47,
  backTopY: 1.38,
  footwellY: 0.0,
});

export const COACH_ROW_POSITIONS_X: Readonly<Record<CoachRowId, number>> =
  Object.freeze({
    R1: 1.5,
    R2: 0.5,
    R3: -0.5,
    R4: -1.5,
  });

export const COACH_COLUMN_POSITIONS_Z: Readonly<Record<CoachSeatColumn, number>> =
  Object.freeze({
    LW: -0.92,
    LA: -0.46,
    RA: 0.46,
    RW: 0.92,
  });

export const COACH_ROWS: readonly CoachRowId[] = Object.freeze([
  "R1",
  "R2",
  "R3",
  "R4",
]);

export const COACH_COLUMNS: readonly CoachSeatColumn[] = Object.freeze([
  "LW",
  "LA",
  "RA",
  "RW",
]);

export const COACH_SEAT_SLOTS: readonly CoachSeatSlot[] = Object.freeze(
  COACH_ROWS.flatMap((rowId, rowIndex) =>
    COACH_COLUMNS.map((column) =>
      Object.freeze({
        slotId: `${rowId}-${column}`,
        rowId,
        rowIndex,
        column,
        bank: (column === "LW" || column === "LA" ? "far" : "near") as CoachBank,
        position: Object.freeze([
          COACH_ROW_POSITIONS_X[rowId],
          0,
          COACH_COLUMN_POSITIONS_Z[column],
        ]) as Vec3,
      }),
    ),
  ),
);

export const COACH_AISLE_CLEAR_WIDTH_Z =
  COACH_COLUMN_POSITIONS_Z.RA -
  COACH_COLUMN_POSITIONS_Z.LA -
  COACH_SEAT_ENVELOPE.widthLateralZ;

export function getSeatSlotById(slotId: string): CoachSeatSlot | undefined {
  return COACH_SEAT_SLOTS.find((s) => s.slotId === slotId);
}

export function validateCoachSeatLayout(): Readonly<{
  valid: boolean;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const slot of COACH_SEAT_SLOTS) {
    if (seen.has(slot.slotId)) {
      issues.push(`Duplicate seat slotId: ${slot.slotId}`);
    }
    seen.add(slot.slotId);
    const halfZ = COACH_SEAT_ENVELOPE.widthLateralZ / 2;
    const minWallZ = -COMMUTE_PROFILE_SPEC.widthZ / 2 + COMMUTE_PROFILE_SPEC.wallThickness;
    const maxWallZ = COMMUTE_PROFILE_SPEC.widthZ / 2 - COMMUTE_PROFILE_SPEC.wallThickness;
    if (slot.position[2] - halfZ < minWallZ || slot.position[2] + halfZ > maxWallZ) {
      issues.push(`Seat ${slot.slotId} exceeds coach lateral wall lining.`);
    }
  }
  if (COACH_SEAT_SLOTS.length !== 16) {
    issues.push(`Expected 16 seat slots, found ${COACH_SEAT_SLOTS.length}.`);
  }
  if (COACH_AISLE_CLEAR_WIDTH_Z < 0.44) {
    issues.push(`Aisle too narrow: ${COACH_AISLE_CLEAR_WIDTH_Z.toFixed(3)}m`);
  }
  return Object.freeze({ valid: issues.length === 0, issues: Object.freeze(issues) });
}
