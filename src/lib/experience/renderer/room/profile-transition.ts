import { clampUnit, smoothstep } from "../transition/config";
import { BEDROOM_PROFILE_SPEC } from "./bedroom-profile";
import { CLASSROOM_NORMALIZED_HULL } from "./classroom-profile";
import { COMMUTE_PROFILE_SPEC } from "./commute-profile";
import { GYM_NORMALIZED_HULL } from "./gym-profile";
import { LABORATORY_NORMALIZED_HULL } from "./laboratory-profile";
import { LIBRARY_NORMALIZED_HULL } from "./library-profile";
import { WORKSPACE_NORMALIZED_HULL } from "./workspace-profile";
import { PERMANENT_ROOM_SPEC } from "./room-spec";

export type StageProfileKind =
  | "bedroom"
  | "commute"
  | "classroom"
  | "laboratory"
  | "library"
  | "gym"
  | "workspace"
  | "standard";

export type ProfileDeckDimensions = Readonly<{
  widthX: number;
  depthZ: number;
  heightY: number;
}>;

export const PROFILE_DIMENSIONS: Readonly<
  Record<StageProfileKind, ProfileDeckDimensions>
> = Object.freeze({
  bedroom: Object.freeze({
    widthX: BEDROOM_PROFILE_SPEC.interiorWidth,
    depthZ: BEDROOM_PROFILE_SPEC.interiorDepth,
    heightY: BEDROOM_PROFILE_SPEC.wallHeight,
  }),
  standard: Object.freeze({
    widthX: PERMANENT_ROOM_SPEC.interiorWidth,
    depthZ: PERMANENT_ROOM_SPEC.interiorDepth,
    heightY: PERMANENT_ROOM_SPEC.wallHeight,
  }),
  commute: Object.freeze({
    widthX: COMMUTE_PROFILE_SPEC.lengthX,
    depthZ: COMMUTE_PROFILE_SPEC.widthZ,
    heightY: COMMUTE_PROFILE_SPEC.heightY,
  }),
  classroom: Object.freeze({
    widthX: CLASSROOM_NORMALIZED_HULL.widthX,
    depthZ: CLASSROOM_NORMALIZED_HULL.depthZ,
    heightY: CLASSROOM_NORMALIZED_HULL.heightY,
  }),
  laboratory: Object.freeze({
    widthX: LABORATORY_NORMALIZED_HULL.widthX,
    depthZ: LABORATORY_NORMALIZED_HULL.depthZ,
    heightY: LABORATORY_NORMALIZED_HULL.heightY,
  }),
  library: Object.freeze({
    widthX: LIBRARY_NORMALIZED_HULL.widthX,
    depthZ: LIBRARY_NORMALIZED_HULL.depthZ,
    heightY: LIBRARY_NORMALIZED_HULL.heightY,
  }),
  gym: Object.freeze({
    widthX: GYM_NORMALIZED_HULL.widthX,
    depthZ: GYM_NORMALIZED_HULL.depthZ,
    heightY: GYM_NORMALIZED_HULL.heightY,
  }),
  workspace: Object.freeze({
    widthX: WORKSPACE_NORMALIZED_HULL.widthX,
    depthZ: WORKSPACE_NORMALIZED_HULL.depthZ,
    heightY: WORKSPACE_NORMALIZED_HULL.heightY,
  }),
});

/**
 * Pure smooth deck silhouette interpolation (used during Phase B reshape
 * between room profiles without stretching furniture or breaking wall holes).
 */
export function interpolateDeckDimensions(
  fromProfile: StageProfileKind,
  toProfile: StageProfileKind,
  progress: number,
): ProfileDeckDimensions {
  const from = PROFILE_DIMENSIONS[fromProfile];
  const to = PROFILE_DIMENSIONS[toProfile];
  const u = smoothstep(clampUnit(progress));
  return Object.freeze({
    widthX: from.widthX + (to.widthX - from.widthX) * u,
    depthZ: from.depthZ + (to.depthZ - from.depthZ) * u,
    heightY: from.heightY + (to.heightY - from.heightY) * u,
  });
}

/**
 * Bounded profile transition schedule for entering/leaving COMMUTE:
 * - Phase A [0, 180ms]: outgoing furniture retracts
 * - Phase B [180, 380ms]: deck silhouette reshapes
 * - Phase C [380, 640ms]: coach rows + occupants reveal (stagger <= 30ms)
 */
export const COMMUTE_PROFILE_TIMING = Object.freeze({
  clearEndMs: 180,
  reshapeEndMs: 380,
  populateEndMs: 640,
  totalMaxMs: 670,
});
