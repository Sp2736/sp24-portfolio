import type { Vec3 } from "../../../../domain";
import {
  GYM_FLOOR_ZONES,
  GYM_NORMALIZED_HULL,
} from "../room/gym-profile";

export const GYM_EQUIPMENT_ANCHORS = Object.freeze({
  rack: Object.freeze({
    id: "gym-dumbbell-rack",
    center: Object.freeze([-1.75, 0, -3.09]) as Vec3,
    lengthX: 3.9,
    depthZ: 0.6,
    heightY: 1.05,
  }),
  benchA: Object.freeze({
    id: "gym-bench-incline-a",
    center: Object.freeze([-1.8, 0, -1.55]) as Vec3,
    lengthX: 1.5,
    depthZ: 0.64,
  }),
  benchB: Object.freeze({
    id: "gym-bench-flat-b",
    center: Object.freeze([0.18, 0, -1.25]) as Vec3,
    lengthX: 1.35,
    depthZ: 0.62,
  }),
  cableStation: Object.freeze({
    id: "gym-cable-station",
    center: Object.freeze([-3.95, 0, 0.65]) as Vec3,
    depthX: 0.8,
    widthZ: 1.6,
    heightY: 2.24,
  }),
  machineM1: Object.freeze({
    id: "gym-red-machine-m1",
    center: Object.freeze([2.85, 0, -2.05]) as Vec3,
    lengthX: 1.7,
    depthZ: 1.35,
    heightY: 1.32,
  }),
  machineM2: Object.freeze({
    id: "gym-red-machine-m2",
    center: Object.freeze([3.1, 0, -0.15]) as Vec3,
    lengthX: 1.4,
    depthZ: 1.1,
    heightY: 1.2,
  }),
  stepBlue: Object.freeze({
    id: "gym-step-blue",
    center: Object.freeze([-1.8, 0, 1.43]) as Vec3,
    lengthX: 0.7,
    depthZ: 0.32,
    heightY: 0.14,
  }),
  turfMat: Object.freeze({
    id: "gym-turf-mat",
    center: Object.freeze([0.65, 0, 1.55]) as Vec3,
    lengthX: 1.65,
    depthZ: 0.6,
  }),
});

export const GYM_LIGHT_POSITIONS_X: readonly number[] = Object.freeze([
  -3.6, -2.1, -0.6, 0.9, 2.4, 3.8,
]);

export function validateGymLayout(): Readonly<{
  valid: boolean;
  issues: readonly string[];
}> {
  const issues: string[] = [];

  if (
    GYM_NORMALIZED_HULL.widthX > 5.2 ||
    GYM_NORMALIZED_HULL.depthZ > 4.0 ||
    GYM_NORMALIZED_HULL.heightY > 2.75
  ) {
    issues.push("Normalized gym hull exceeds shared 5.20 x 4.00 x 2.75 m plinth.");
  }

  // Benches A & B remain separated along X
  const benchAMaxX =
    GYM_EQUIPMENT_ANCHORS.benchA.center[0] +
    GYM_EQUIPMENT_ANCHORS.benchA.lengthX / 2;
  const benchBMinX =
    GYM_EQUIPMENT_ANCHORS.benchB.center[0] -
    GYM_EQUIPMENT_ANCHORS.benchB.lengthX / 2;
  if (benchBMinX - benchAMaxX < 0.4) {
    issues.push("Benches A and B lack safe horizontal separation.");
  }

  // Red machines M1 & M2 remain separated along Z and clear turf
  const m1MaxZ =
    GYM_EQUIPMENT_ANCHORS.machineM1.center[2] +
    GYM_EQUIPMENT_ANCHORS.machineM1.depthZ / 2;
  const m2MinZ =
    GYM_EQUIPMENT_ANCHORS.machineM2.center[2] -
    GYM_EQUIPMENT_ANCHORS.machineM2.depthZ / 2;
  const m2MaxZ =
    GYM_EQUIPMENT_ANCHORS.machineM2.center[2] +
    GYM_EQUIPMENT_ANCHORS.machineM2.depthZ / 2;
  if (m2MinZ - m1MaxZ < 0.4) {
    issues.push("Red machines M1 and M2 lack safe separation.");
  }
  if (m2MaxZ >= GYM_FLOOR_ZONES.turf.minZ) {
    issues.push("Red machine M2 encroaches onto green turf zone.");
  }

  // Step & mat sit strictly inside green turf strip
  const turf = GYM_FLOOR_ZONES.turf;
  for (const prop of [GYM_EQUIPMENT_ANCHORS.stepBlue, GYM_EQUIPMENT_ANCHORS.turfMat]) {
    if (
      prop.center[0] - prop.lengthX / 2 < turf.minX ||
      prop.center[0] + prop.lengthX / 2 > turf.maxX ||
      prop.center[2] - prop.depthZ / 2 < turf.minZ ||
      prop.center[2] + prop.depthZ / 2 > turf.maxZ
    ) {
      issues.push(`${prop.id} extends outside turf strip.`);
    }
  }

  // Warm wood studio edge remains completely empty
  const wood = GYM_FLOOR_ZONES.wood;
  if (GYM_EQUIPMENT_ANCHORS.turfMat.center[2] + GYM_EQUIPMENT_ANCHORS.turfMat.depthZ / 2 > wood.minZ) {
    issues.push("Turf mat encroaches onto empty wood studio edge.");
  }

  return Object.freeze({
    valid: issues.length === 0,
    issues: Object.freeze(issues),
  });
}
