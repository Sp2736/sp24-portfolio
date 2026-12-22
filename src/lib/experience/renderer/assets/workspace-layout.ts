import type { Vec3 } from "../../../../domain";
import {
  WORKSPACE_INTERIOR_ENVELOPE,
  WORKSPACE_NORMALIZED_HULL,
} from "../room/workspace-profile";

export const WORKSPACE_DESK_SPEC = Object.freeze({
  centerX: -1.96,
  centerZ: -0.2,
  depthX: 0.68,
  widthZ: 1.7,
  topY: 0.76,
  thickness: 0.032,
  leftPedestalWidthZ: 0.38, // +Z end (near stair)
  rightPedestalWidthZ: 0.42, // -Z end (open PC shelves)
});

export const WORKSPACE_CHAIR_POS: Vec3 = Object.freeze([-0.99, 0, -0.2]);
export const WORKSPACE_CHAIR_RADIUS = 0.34;

export const WORKSPACE_DEVICES = Object.freeze({
  laptopPos: Object.freeze([-1.91, 0.76, 0.29]) as Vec3,
  pcMonitorPos: Object.freeze([-2.16, 0.76, -0.43]) as Vec3,
  pcKeyboardPos: Object.freeze([-1.94, 0.76, -0.43]) as Vec3,
  mouseMatPos: Object.freeze([-1.76, 0.76, -0.78]) as Vec3,
  foldingStandPos: Object.freeze([-1.76, 0.76, -0.02]) as Vec3,
  clockPos: Object.freeze([-2.06, 0.76, -0.77]) as Vec3,
  penCupPos: Object.freeze([-2.18, 0.76, -0.92]) as Vec3,
  speakerPos: Object.freeze([-2.0, 0.76, -0.93]) as Vec3,
  pcTowerPos: Object.freeze([-1.96, 0.39, -0.84]) as Vec3,
  routerPos: Object.freeze([-2.285, 1.62, 0.13]) as Vec3,
});

/**
 * Single tidy four-socket extension strip (explicit owner requirement).
 * Mounted visibly inside/against rear desk apron facing +X so all 4 outlets read cleanly.
 */
export const WORKSPACE_EXTENSION_STRIP = Object.freeze({
  count: 1,
  socketCount: 4,
  position: Object.freeze([-2.24, 0.62, -0.18]) as Vec3,
  size: Object.freeze([0.048, 0.056, 0.28]) as Vec3,
});

export const WORKSPACE_STAIR_SPEC = Object.freeze({
  minX: -2.3,
  maxX: -0.48,
  minZ: 0.91,
  maxZ: 1.76,
  treadCount: 5,
  treadGoingX: 0.28,
  treadRiseY: 0.18,
  landingLengthX: 0.42,
});

export const WORKSPACE_SWING_SPEC = Object.freeze({
  seatCenter: Object.freeze([0.98, 0.49, -0.55]) as Vec3,
  pivotY: 2.61, // anchored strictly to ws-swing-beam bottom Y = 2.61
  beamMountX: 0.98,
  beamMountZ: -0.55,
  spreaderY: 1.92,
  spreaderWidthZ: 0.9,
  seatWidthZ: 0.7,
  seatDepthX: 0.65,
});

export const WORKSPACE_FAN_POSITION: Vec3 = Object.freeze([-0.64, 2.48, -0.55]);
export const WORKSPACE_FAN_RADIUS = 0.48;
export const WORKSPACE_BASKET_POSITION: Vec3 = Object.freeze([0.12, 0, -1.42]);

/**
 * Explicit semantic asset roles included in workspace — verified zero laundry,
 * zero clothes hanger, zero drying lines, zero towels.
 */
export const WORKSPACE_ALLOWED_ROLES: readonly string[] = Object.freeze([
  "desk",
  "chair",
  "laptop-code",
  "pc-split",
  "pc-tower",
  "keyboard",
  "mouse-mat",
  "folding-stand",
  "wood-clock",
  "pen-cup",
  "red-speaker",
  "extension-strip",
  "wall-router",
  "staircase",
  "ornamental-railing",
  "swing-suspension",
  "swing-cushion",
  "window-curtain",
  "red-basket",
  "ceiling-fan",
]);

export const WORKSPACE_FORBIDDEN_LAUNDRY_TERMS: readonly string[] = Object.freeze([
  "clothes-hanger",
  "drying-bar",
  "clothesline",
  "laundry",
  "hanging-towel",
  "swing-cloth",
]);

export function validateWorkspaceLayout(): Readonly<{
  valid: boolean;
  displayCount: number;
  extensionStripCount: number;
  socketCount: number;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const env = WORKSPACE_INTERIOR_ENVELOPE;

  // Normalized hull fits shared 5.20 x 4.00 x 2.75 m plinth
  if (
    WORKSPACE_NORMALIZED_HULL.widthX > 5.2 ||
    WORKSPACE_NORMALIZED_HULL.depthZ > 4.0 ||
    WORKSPACE_NORMALIZED_HULL.heightY > 2.75
  ) {
    issues.push("Normalized workspace hull exceeds shared plinth.");
  }

  // Desk lies strictly inside interior envelope
  const deskMinX = WORKSPACE_DESK_SPEC.centerX - WORKSPACE_DESK_SPEC.depthX / 2;
  const deskMaxX = WORKSPACE_DESK_SPEC.centerX + WORKSPACE_DESK_SPEC.depthX / 2;
  const deskMinZ = WORKSPACE_DESK_SPEC.centerZ - WORKSPACE_DESK_SPEC.widthZ / 2;
  const deskMaxZ = WORKSPACE_DESK_SPEC.centerZ + WORKSPACE_DESK_SPEC.widthZ / 2;
  if (deskMinX < env.min[0] || deskMaxX > env.max[0]) {
    issues.push("Workspace desk exceeds X room bounds.");
  }
  if (deskMinZ < env.min[2] || deskMaxZ > env.max[2]) {
    issues.push("Workspace desk exceeds Z room bounds.");
  }

  // Stair clears desk (+Z side gap)
  if (WORKSPACE_STAIR_SPEC.minZ - deskMaxZ < 0.2) {
    issues.push("Staircase sits too close to desk edge.");
  }

  // Chair clears swing
  const chairMaxX = WORKSPACE_CHAIR_POS[0] + WORKSPACE_CHAIR_RADIUS;
  const swingMinX = WORKSPACE_SWING_SPEC.seatCenter[0] - WORKSPACE_SWING_SPEC.seatDepthX / 2;
  if (swingMinX - chairMaxX < 0.6) {
    issues.push("Chair lacks safe separation from hanging swing.");
  }

  // Fan rotor clears swing ropes (X separation >= radius + 0.50m)
  if (
    Math.abs(WORKSPACE_SWING_SPEC.beamMountX - WORKSPACE_FAN_POSITION[0]) <
    WORKSPACE_FAN_RADIUS + 0.5
  ) {
    issues.push("Ceiling fan swept radius overlaps swing suspension.");
  }

  // Zero forbidden laundry roles
  for (const role of WORKSPACE_ALLOWED_ROLES) {
    for (const forbidden of WORKSPACE_FORBIDDEN_LAUNDRY_TERMS) {
      if (role.includes(forbidden)) {
        issues.push(`Forbidden laundry role detected: ${role}`);
      }
    }
  }

  // Hard owner gate: exactly 1 extension strip with exactly 4 sockets
  if (WORKSPACE_EXTENSION_STRIP.count !== 1 || WORKSPACE_EXTENSION_STRIP.socketCount !== 4) {
    issues.push("Extension strip must be exactly 1 unit with 4 sockets.");
  }

  return Object.freeze({
    valid: issues.length === 0,
    displayCount: 2, // laptop-code + pc-split (single physical external monitor!)
    extensionStripCount: WORKSPACE_EXTENSION_STRIP.count,
    socketCount: WORKSPACE_EXTENSION_STRIP.socketCount,
    issues: Object.freeze(issues),
  });
}
