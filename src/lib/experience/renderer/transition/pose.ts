import type { Transform, Vec3 } from "../../../../domain";
import { computePlacedWorldBounds, validatePlacementInRoom } from "../assets/placement";
import type { BoundingBox3, RoomWindowSpec } from "../room/types";
import { clampUnit } from "./config";
import type { Pose, SceneObjectTarget, TransitionPolicy } from "./types";

const TWO_PI = Math.PI * 2;

export function isFiniteVec3(v: Vec3): boolean {
  return (
    Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2])
  );
}

export function isPositiveFiniteVec3(v: Vec3): boolean {
  return (
    isFiniteVec3(v) && v[0] > 0 && v[1] > 0 && v[2] > 0
  );
}

export function isValidTransform(transform: Transform): boolean {
  return (
    isFiniteVec3(transform.position) &&
    isFiniteVec3(transform.rotation) &&
    isPositiveFiniteVec3(transform.scale)
  );
}

export function isValidPose(pose: Pose): boolean {
  return (
    isFiniteVec3(pose.position) &&
    isFiniteVec3(pose.rotation) &&
    isPositiveFiniteVec3(pose.scale) &&
    typeof pose.visible === "boolean"
  );
}

export function freezeVec3(v: Vec3): Vec3 {
  return Object.freeze([v[0], v[1], v[2]]) as Vec3;
}

export function transformToPose(transform: Transform, visible = true): Pose {
  if (!isValidTransform(transform)) {
    throw new RangeError(
      "Transform must have finite position/rotation and positive finite scale.",
    );
  }
  return Object.freeze({
    position: freezeVec3(transform.position),
    rotation: freezeVec3(transform.rotation),
    scale: freezeVec3(transform.scale),
    visible,
  });
}

export function makeScaledPose(
  base: Pose,
  factor: number,
  visible: boolean,
): Pose {
  if (!Number.isFinite(factor) || factor <= 0) {
    throw new RangeError("Scale factor must be a positive finite number.");
  }
  return Object.freeze({
    position: freezeVec3(base.position),
    rotation: freezeVec3(base.rotation),
    scale: Object.freeze([
      base.scale[0] * factor,
      base.scale[1] * factor,
      base.scale[2] * factor,
    ]) as Vec3,
    visible,
  });
}

/**
 * Shortest signed angular delta in (-PI, PI].
 */
export function wrapAngleDelta(fromRad: number, toRad: number): number {
  let delta = (toRad - fromRad) % TWO_PI;
  if (delta > Math.PI) delta -= TWO_PI;
  if (delta <= -Math.PI) delta += TWO_PI;
  return delta;
}

/**
 * Interpolates angles via shortest signed delta with exact endpoints.
 */
export function interpolateAngle(
  fromRad: number,
  toRad: number,
  t: number,
): number {
  const u = clampUnit(t);
  if (u === 0) return fromRad;
  if (u === 1) return toRad;
  return fromRad + wrapAngleDelta(fromRad, toRad) * u;
}

function vec3Close(a: Vec3, b: Vec3, tol: number): boolean {
  return (
    Math.abs(a[0] - b[0]) <= tol &&
    Math.abs(a[1] - b[1]) <= tol &&
    Math.abs(a[2] - b[2]) <= tol
  );
}

function anglesClose(a: Vec3, b: Vec3, tol: number): boolean {
  return (
    Math.abs(wrapAngleDelta(a[0], b[0])) <= tol &&
    Math.abs(wrapAngleDelta(a[1], b[1])) <= tol &&
    Math.abs(wrapAngleDelta(a[2], b[2])) <= tol
  );
}

export function posesEqual(
  a: Pose,
  b: Pose,
  policy: TransitionPolicy,
): boolean {
  return (
    a.visible === b.visible &&
    vec3Close(a.position, b.position, policy.positionTolerance) &&
    anglesClose(a.rotation, b.rotation, policy.rotationTolerance) &&
    vec3Close(a.scale, b.scale, policy.scaleTolerance)
  );
}

export function anchorsEqual(
  a: Pose,
  b: Pose,
  policy: TransitionPolicy,
): boolean {
  return (
    vec3Close(a.position, b.position, policy.positionTolerance) &&
    anglesClose(a.rotation, b.rotation, policy.rotationTolerance)
  );
}

export function interpolatePose(
  from: Pose,
  to: Pose,
  t: number,
  visible: boolean,
): Pose {
  const u = clampUnit(t);
  if (u === 0) {
    return Object.freeze({
      position: freezeVec3(from.position),
      rotation: freezeVec3(from.rotation),
      scale: freezeVec3(from.scale),
      visible,
    });
  }
  if (u === 1) {
    return Object.freeze({
      position: freezeVec3(to.position),
      rotation: freezeVec3(to.rotation),
      scale: freezeVec3(to.scale),
      visible,
    });
  }
  return Object.freeze({
    position: Object.freeze([
      from.position[0] + (to.position[0] - from.position[0]) * u,
      from.position[1] + (to.position[1] - from.position[1]) * u,
      from.position[2] + (to.position[2] - from.position[2]) * u,
    ]) as Vec3,
    rotation: Object.freeze([
      interpolateAngle(from.rotation[0], to.rotation[0], u),
      interpolateAngle(from.rotation[1], to.rotation[1], u),
      interpolateAngle(from.rotation[2], to.rotation[2], u),
    ]) as Vec3,
    scale: Object.freeze([
      from.scale[0] + (to.scale[0] - from.scale[0]) * u,
      from.scale[1] + (to.scale[1] - from.scale[1]) * u,
      from.scale[2] + (to.scale[2] - from.scale[2]) * u,
    ]) as Vec3,
    visible,
  });
}

function maxCornerRadius(bounds: BoundingBox3, scale: Vec3): number {
  const xs = [bounds.min[0] * scale[0], bounds.max[0] * scale[0]];
  const ys = [bounds.min[1] * scale[1], bounds.max[1] * scale[1]];
  const zs = [bounds.min[2] * scale[2], bounds.max[2] * scale[2]];
  let maxR = 0;
  for (const x of xs) {
    for (const y of ys) {
      for (const z of zs) {
        const r = Math.hypot(x, y, z);
        if (r > maxR) maxR = r;
      }
    }
  }
  return maxR;
}

/**
 * Computes a conservative world-space AABB enclosing the entire motion path
 * from `from` to `to`. Translation-only moves use the exact union of endpoint
 * AABBs; moves changing rotation or scale use a conservative sphere-expanded
 * envelope around start and end anchors.
 */
export function computeSweptMoveBounds(
  target: SceneObjectTarget,
  from: Pose,
  to: Pose,
  tolerance = 1e-4,
): BoundingBox3 {
  const normalizedBounds = target.asset.descriptor.normalizedBounds;
  const sameRotation = anglesClose(from.rotation, to.rotation, tolerance);
  const sameScale = vec3Close(from.scale, to.scale, tolerance);

  if (sameRotation && sameScale) {
    const startBox = computePlacedWorldBounds(normalizedBounds, {
      position: from.position,
      rotation: from.rotation,
      scale: from.scale,
    });
    const endBox = computePlacedWorldBounds(normalizedBounds, {
      position: to.position,
      rotation: to.rotation,
      scale: to.scale,
    });
    return Object.freeze({
      min: Object.freeze([
        Math.min(startBox.min[0], endBox.min[0]),
        Math.min(startBox.min[1], endBox.min[1]),
        Math.min(startBox.min[2], endBox.min[2]),
      ]) as Vec3,
      max: Object.freeze([
        Math.max(startBox.max[0], endBox.max[0]),
        Math.max(startBox.max[1], endBox.max[1]),
        Math.max(startBox.max[2], endBox.max[2]),
      ]) as Vec3,
    });
  }

  const maxR = Math.max(
    maxCornerRadius(normalizedBounds, from.scale),
    maxCornerRadius(normalizedBounds, to.scale),
  );
  const minYRaw = Math.min(from.position[1], to.position[1]) - maxR;
  const minY =
    target.mount === "floor" ? Math.max(0, minYRaw) : minYRaw;

  return Object.freeze({
    min: Object.freeze([
      Math.min(from.position[0], to.position[0]) - maxR,
      minY,
      Math.min(from.position[2], to.position[2]) - maxR,
    ]) as Vec3,
    max: Object.freeze([
      Math.max(from.position[0], to.position[0]) + maxR,
      Math.max(from.position[1], to.position[1]) + maxR,
      Math.max(from.position[2], to.position[2]) + maxR,
    ]) as Vec3,
  });
}

/**
 * Checks whether a shared object move can safely interpolate directly along
 * a straight path without violating room bounds, floor, ceiling, or window.
 * If rotation/scale changes on a shared move, conservatively falls back to
 * two-phase retract/relocate/reveal unless anchors match exactly.
 */
export function isSafeDirectMove(
  target: SceneObjectTarget,
  from: Pose,
  to: Pose,
  interiorEnvelope: BoundingBox3,
  policy: TransitionPolicy,
  options: Readonly<{
    windowSpec?: RoomWindowSpec;
    rearWallInteriorZ?: number;
  }> = {},
): boolean {
  const sameRotation = anglesClose(
    from.rotation,
    to.rotation,
    policy.rotationTolerance,
  );
  const sameScale = vec3Close(from.scale, to.scale, policy.scaleTolerance);

  // Changing orientation or scale while translating risks mid-path corner clipping.
  if (!sameRotation && !vec3Close(from.position, to.position, policy.positionTolerance)) {
    return false;
  }
  if (!sameScale && !vec3Close(from.position, to.position, policy.positionTolerance)) {
    return false;
  }

  const swept = computeSweptMoveBounds(
    target,
    from,
    to,
    policy.positionTolerance,
  );

  // For floor-mounted objects, check exact Y contact does not float/sink mid-move.
  const result = validatePlacementInRoom(
    swept,
    interiorEnvelope,
    target.mount,
    options,
  );
  return result.valid;
}
