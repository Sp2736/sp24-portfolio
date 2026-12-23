import type { Vec3 } from "../../../../domain";
import {
  LIBRARY_INTERIOR_ENVELOPE,
  LIBRARY_NORMALIZED_HULL,
} from "../room/library-profile";

export type LibraryRackId = "A" | "B" | "C";

export type LibraryRackSpec = Readonly<{
  id: LibraryRackId;
  centerX: number;
  centerZ: number;
  lengthX: number;
  depthZ: number;
  heightY: number;
  bayCount: 2;
  shelfTopYs: readonly number[];
}>;

export const LIBRARY_RACKS: readonly LibraryRackSpec[] = Object.freeze([
  Object.freeze({
    id: "A",
    centerX: -2.0,
    centerZ: -2.35,
    lengthX: 3.1,
    depthZ: 0.56,
    heightY: 2.06,
    bayCount: 2,
    shelfTopYs: Object.freeze([0.12, 0.5, 0.88, 1.26, 1.64]),
  }),
  Object.freeze({
    id: "B",
    centerX: -2.0,
    centerZ: -0.45,
    lengthX: 3.1,
    depthZ: 0.56,
    heightY: 2.06,
    bayCount: 2,
    shelfTopYs: Object.freeze([0.12, 0.5, 0.88, 1.26, 1.64]),
  }),
  // Shorter cutaway stack C keeps browsing readers clearly visible from fixed camera
  Object.freeze({
    id: "C",
    centerX: -2.0,
    centerZ: 1.45,
    lengthX: 2.6,
    depthZ: 0.56,
    heightY: 1.53,
    bayCount: 2,
    shelfTopYs: Object.freeze([0.12, 0.47, 0.82, 1.17]),
  }),
]);

export const LIBRARY_AISLE_AB_WIDTH_Z =
  (LIBRARY_RACKS[1].centerZ - LIBRARY_RACKS[1].depthZ / 2) -
  (LIBRARY_RACKS[0].centerZ + LIBRARY_RACKS[0].depthZ / 2); // 1.34 m

export const LIBRARY_AISLE_BC_WIDTH_Z =
  (LIBRARY_RACKS[2].centerZ - LIBRARY_RACKS[2].depthZ / 2) -
  (LIBRARY_RACKS[1].centerZ + LIBRARY_RACKS[1].depthZ / 2); // 1.34 m

export const LIBRARY_ROUND_TABLE = Object.freeze({
  centerX: 1.95,
  centerZ: 0.65,
  topY: 0.75,
  radius: 0.82,
  thickness: 0.04,
  chairRadius: 1.15,
  laptopRadius: 0.52,
  pedestalBaseRadius: 0.38,
});

export type StudySeatId = "C1" | "C2" | "C3" | "C4";

export type LibraryStudySeat = Readonly<{
  seatId: StudySeatId;
  angleDeg: number;
  chairPosition: Vec3;
  laptopPosition: Vec3;
  /** Yaw rotating a chair/actor built facing -Z to point strictly inward toward table center */
  yawRad: number;
}>;

function makeSeat(seatId: StudySeatId, angleDeg: number): LibraryStudySeat {
  const rad = (angleDeg * Math.PI) / 180;
  const cx = LIBRARY_ROUND_TABLE.centerX + Math.cos(rad) * LIBRARY_ROUND_TABLE.chairRadius;
  const cz = LIBRARY_ROUND_TABLE.centerZ + Math.sin(rad) * LIBRARY_ROUND_TABLE.chairRadius;
  const lx = LIBRARY_ROUND_TABLE.centerX + Math.cos(rad) * LIBRARY_ROUND_TABLE.laptopRadius;
  const lz = LIBRARY_ROUND_TABLE.centerZ + Math.sin(rad) * LIBRARY_ROUND_TABLE.laptopRadius;
  // Local forward is (0, 0, -1). Under rotateY(yaw): x' = -sin(yaw), z' = -cos(yaw).
  // To match inward vector (-cos(rad), -sin(rad)), sin(yaw) = cos(rad) & cos(yaw) = sin(rad) -> yaw = PI/2 - rad.
  const yawRad = Math.PI / 2 - rad;
  return Object.freeze({
    seatId,
    angleDeg,
    chairPosition: Object.freeze([cx, 0, cz]) as Vec3,
    laptopPosition: Object.freeze([lx, LIBRARY_ROUND_TABLE.topY, lz]) as Vec3,
    yawRad,
  });
}

export const LIBRARY_STUDY_SEATS: readonly LibraryStudySeat[] = Object.freeze([
  makeSeat("C1", 225),
  makeSeat("C2", 315),
  makeSeat("C3", 45),
  makeSeat("C4", 135),
]);

export type StandingReaderId = "P1" | "P2" | "P3" | "P4";

export type LibraryStandingAnchor = Readonly<{
  readerId: StandingReaderId;
  position: Vec3;
  /** Yaw rotating local forward -Z toward target rack face */
  yawRad: number;
  targetRack: LibraryRackId;
  role: "picker" | "scanner" | "reader-open" | "comparer";
}>;

export const LIBRARY_STANDING_ANCHORS: readonly LibraryStandingAnchor[] =
  Object.freeze([
    // P1 faces Stack A +Z face (looks -Z -> yaw 0)
    Object.freeze({
      readerId: "P1",
      position: Object.freeze([-2.75, 0, -1.56]) as Vec3,
      yawRad: 0,
      targetRack: "A",
      role: "picker",
    }),
    // P2 faces Stack A +Z face (looks -Z -> yaw 0)
    Object.freeze({
      readerId: "P2",
      position: Object.freeze([-1.02, 0, -1.56]) as Vec3,
      yawRad: 0,
      targetRack: "A",
      role: "scanner",
    }),
    // P3 faces Stack B +Z face holding open book (looks -Z -> yaw 0)
    Object.freeze({
      readerId: "P3",
      position: Object.freeze([-2.42, 0, 0.32]) as Vec3,
      yawRad: 0,
      targetRack: "B",
      role: "reader-open",
    }),
    // P4 faces Stack C -Z face (looks +Z -> yaw PI)
    Object.freeze({
      readerId: "P4",
      position: Object.freeze([-1.01, 0, 0.68]) as Vec3,
      yawRad: Math.PI,
      targetRack: "C",
      role: "comparer",
    }),
  ]);

export const LIBRARY_FAN_POSITIONS: readonly Vec3[] = Object.freeze([
  Object.freeze([-2.0, 2.86, -1.75]) as Vec3,
  Object.freeze([1.72, 2.84, -0.7]) as Vec3,
]);

export const LIBRARY_TUBE_X_POSITIONS: readonly number[] = Object.freeze([
  -3.1, -1.1, 0.9, 2.8,
]);

export function validateLibraryLayout(): Readonly<{
  valid: boolean;
  rackCount: number;
  studySeatCount: number;
  standingReaderCount: number;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const env = LIBRARY_INTERIOR_ENVELOPE;

  if (
    LIBRARY_NORMALIZED_HULL.widthX > 5.2 ||
    LIBRARY_NORMALIZED_HULL.depthZ > 4.0 ||
    LIBRARY_NORMALIZED_HULL.heightY > 2.75
  ) {
    issues.push("Normalized library hull exceeds shared 5.20 x 4.00 x 2.75 m plinth.");
  }

  if (LIBRARY_RACKS.length !== 3) {
    issues.push(`Expected 3 racks, found ${LIBRARY_RACKS.length}.`);
  }
  if (LIBRARY_AISLE_AB_WIDTH_Z < 1.3 || LIBRARY_AISLE_BC_WIDTH_Z < 1.3) {
    issues.push("Rack aisles fell below 1.30 m minimum.");
  }
  if (LIBRARY_STUDY_SEATS.length !== 4) {
    issues.push(`Expected 4 round-table seats, found ${LIBRARY_STUDY_SEATS.length}.`);
  }
  if (LIBRARY_STANDING_ANCHORS.length !== 4) {
    issues.push(`Expected 4 standing readers, found ${LIBRARY_STANDING_ANCHORS.length}.`);
  }

  // Verify racks clear walls and round-table zone
  const tableMinX = LIBRARY_ROUND_TABLE.centerX - LIBRARY_ROUND_TABLE.chairRadius - 0.34;
  for (const rack of LIBRARY_RACKS) {
    const minX = rack.centerX - rack.lengthX / 2;
    const maxX = rack.centerX + rack.lengthX / 2;
    if (minX < env.min[0] || maxX > env.max[0]) {
      issues.push(`Rack ${rack.id} exceeds X envelope.`);
    }
    if (maxX > tableMinX - 0.3) {
      issues.push(`Rack ${rack.id} encroaches on round-table study zone.`);
    }
  }

  // Verify chairs fit inside room envelope
  for (const seat of LIBRARY_STUDY_SEATS) {
    if (
      seat.chairPosition[0] - 0.33 < env.min[0] ||
      seat.chairPosition[0] + 0.33 > env.max[0] ||
      seat.chairPosition[2] - 0.33 < env.min[2] ||
      seat.chairPosition[2] + 0.33 > env.max[2]
    ) {
      issues.push(`Study chair ${seat.seatId} exceeds interior bounds.`);
    }
  }

  return Object.freeze({
    valid: issues.length === 0,
    rackCount: LIBRARY_RACKS.length,
    studySeatCount: LIBRARY_STUDY_SEATS.length,
    standingReaderCount: LIBRARY_STANDING_ANCHORS.length,
    issues: Object.freeze(issues),
  });
}
