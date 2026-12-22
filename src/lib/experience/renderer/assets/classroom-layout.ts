import type { Vec3 } from "../../../../domain";
import {
  CLASSROOM_INTERIOR_ENVELOPE,
  CLASSROOM_NORMALIZED_HULL,
} from "../room/classroom-profile";

export type ClassroomRowId = "R1" | "R2" | "R3" | "R4";
export type ClassroomBankId = "L" | "C" | "R";
export type ClassroomSeatSide = "a" | "b";

export type ClassroomStationSpec = Readonly<{
  stationId: string;
  rowId: ClassroomRowId;
  bankId: ClassroomBankId;
  deskCenter: Vec3;
  chairPositions: readonly [Vec3, Vec3];
  hasBag: boolean;
  bagColor?: string;
}>;

export type ClassroomSeatSlot = Readonly<{
  slotId: string;
  stationId: string;
  rowId: ClassroomRowId;
  bankId: ClassroomBankId;
  side: ClassroomSeatSide;
  chairPosition: Vec3;
  deskCenter: Vec3;
}>;

export const CLASSROOM_ROWS: readonly ClassroomRowId[] = Object.freeze([
  "R1",
  "R2",
  "R3",
  "R4",
]);

export const CLASSROOM_BANKS: readonly ClassroomBankId[] = Object.freeze([
  "L",
  "C",
  "R",
]);

export const CLASSROOM_ROW_X: Readonly<Record<ClassroomRowId, number>> =
  Object.freeze({
    R1: -1.4,
    R2: -0.12,
    R3: 1.16,
    R4: 2.44,
  });

export const CLASSROOM_BANK_Z: Readonly<Record<ClassroomBankId, number>> =
  Object.freeze({
    L: -2.1,
    C: 0.0,
    R: 2.1,
  });

export const CLASSROOM_DESK_SIZE = Object.freeze({
  depthX: 0.5,
  widthZ: 1.36,
  topY: 0.75,
  thickness: 0.034,
});

export const CLASSROOM_CHAIR_SIZE = Object.freeze({
  widthZ: 0.45,
  depthX: 0.44,
  seatTopY: 0.45,
  backTopY: 0.89,
  offsetBehindDeskX: 0.57,
  sideOffsetZ: 0.32,
});

export const CLASSROOM_INTERNAL_AISLE_Z =
  CLASSROOM_BANK_Z.C - CLASSROOM_BANK_Z.L - CLASSROOM_DESK_SIZE.widthZ; // 0.74m

export const CLASSROOM_LECTURER_POSITION: Vec3 = Object.freeze([-2.55, 0, -0.3]);
export const CLASSROOM_LECTERN_POSITION: Vec3 = Object.freeze([-3.1, 0, 1.95]);
export const CLASSROOM_FAN_POSITIONS: readonly Vec3[] = Object.freeze([
  Object.freeze([-1.65, 2.93, -2.0]) as Vec3,
  Object.freeze([0.15, 2.93, -2.0]) as Vec3,
  Object.freeze([1.95, 2.93, -2.0]) as Vec3,
]);

const BAG_STATIONS: Readonly<Record<string, string>> = Object.freeze({
  "R1-L": "#8E5A46", // muted rust-orange
  "R2-C": "#333840", // charcoal
  "R3-R": "#36465C", // navy
});

export const CLASSROOM_STATIONS: readonly ClassroomStationSpec[] = Object.freeze(
  CLASSROOM_ROWS.flatMap((rowId) =>
    CLASSROOM_BANKS.map((bankId) => {
      const stationId = `${rowId}-${bankId}`;
      const dx = CLASSROOM_ROW_X[rowId];
      const dz = CLASSROOM_BANK_Z[bankId];
      const chairX = dx + CLASSROOM_CHAIR_SIZE.offsetBehindDeskX;
      const bagColor = BAG_STATIONS[stationId];
      return Object.freeze({
        stationId,
        rowId,
        bankId,
        deskCenter: Object.freeze([dx, 0, dz]) as Vec3,
        chairPositions: Object.freeze([
          Object.freeze([chairX, 0, dz - CLASSROOM_CHAIR_SIZE.sideOffsetZ]) as Vec3,
          Object.freeze([chairX, 0, dz + CLASSROOM_CHAIR_SIZE.sideOffsetZ]) as Vec3,
        ]) as readonly [Vec3, Vec3],
        hasBag: bagColor !== undefined,
        bagColor,
      });
    }),
  ),
);

export const CLASSROOM_SEAT_SLOTS: readonly ClassroomSeatSlot[] = Object.freeze(
  CLASSROOM_STATIONS.flatMap((st) => [
    Object.freeze({
      slotId: `${st.stationId}-a`,
      stationId: st.stationId,
      rowId: st.rowId,
      bankId: st.bankId,
      side: "a" as const,
      chairPosition: st.chairPositions[0],
      deskCenter: st.deskCenter,
    }),
    Object.freeze({
      slotId: `${st.stationId}-b`,
      stationId: st.stationId,
      rowId: st.rowId,
      bankId: st.bankId,
      side: "b" as const,
      chairPosition: st.chairPositions[1],
      deskCenter: st.deskCenter,
    }),
  ]),
);

export function getClassroomSeatSlotById(
  slotId: string,
): ClassroomSeatSlot | undefined {
  return CLASSROOM_SEAT_SLOTS.find((s) => s.slotId === slotId);
}

export function validateClassroomLayout(): Readonly<{
  valid: boolean;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  if (CLASSROOM_STATIONS.length !== 12) {
    issues.push(`Expected 12 stations, found ${CLASSROOM_STATIONS.length}.`);
  }
  if (CLASSROOM_SEAT_SLOTS.length !== 24) {
    issues.push(`Expected 24 seat slots, found ${CLASSROOM_SEAT_SLOTS.length}.`);
  }
  if (CLASSROOM_INTERNAL_AISLE_Z < 0.7) {
    issues.push(`Internal aisle ${CLASSROOM_INTERNAL_AISLE_Z.toFixed(3)}m < 0.70m.`);
  }
  // Normalized hull fits cleanly inside shared 5.20 x 4.00 x 2.75 plinth
  if (CLASSROOM_NORMALIZED_HULL.widthX > 5.2 || CLASSROOM_NORMALIZED_HULL.depthZ > 4.0) {
    issues.push("Normalized classroom hull exceeds shared 5.20 x 4.00m plinth.");
  }

  const seenSlots = new Set<string>();
  const env = CLASSROOM_INTERIOR_ENVELOPE;
  for (const st of CLASSROOM_STATIONS) {
    const minZ = st.deskCenter[2] - CLASSROOM_DESK_SIZE.widthZ / 2;
    const maxZ = st.deskCenter[2] + CLASSROOM_DESK_SIZE.widthZ / 2;
    const minX = st.deskCenter[0] - CLASSROOM_DESK_SIZE.depthX / 2;
    const maxChairX = st.chairPositions[0][0] + CLASSROOM_CHAIR_SIZE.depthX / 2;
    if (minZ < env.min[2] || maxZ > env.max[2]) {
      issues.push(`Station ${st.stationId} exceeds lateral room walls.`);
    }
    if (minX < env.min[0] || maxChairX > env.max[0]) {
      issues.push(`Station ${st.stationId} exceeds longitudinal room bounds.`);
    }
  }
  for (const slot of CLASSROOM_SEAT_SLOTS) {
    if (seenSlots.has(slot.slotId)) {
      issues.push(`Duplicate classroom slotId: ${slot.slotId}`);
    }
    seenSlots.add(slot.slotId);
  }
  return Object.freeze({ valid: issues.length === 0, issues: Object.freeze(issues) });
}
