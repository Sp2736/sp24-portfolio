import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "../room/types";
import type { AssetNormalizationSpec } from "./types";

function isFiniteVec3(v: Vec3): boolean {
  return (
    Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2])
  );
}

function isValidBounds(b: BoundingBox3): boolean {
  if (!isFiniteVec3(b.min) || !isFiniteVec3(b.max)) return false;
  return b.max[0] > b.min[0] && b.max[1] > b.min[1] && b.max[2] > b.min[2];
}

/**
 * Rotates a point using Three.js default Euler 'XYZ' matrix order
 * (intrinsic X -> Y -> Z, equivalent to R = Rx * Ry * Rz applied to v).
 */
export function rotatePointEulerXYZ(point: Vec3, rotation: Vec3): Vec3 {
  const [x, y, z] = point;
  const [rx, ry, rz] = rotation;

  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  const z1 = z;

  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = x1 * cy + z1 * sy;
  const y2 = y1;
  const z2 = -x1 * sy + z1 * cy;

  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const x3 = x2;
  const y3 = y2 * cx - z2 * sx;
  const z3 = y2 * sx + z2 * cx;

  return [x3, y3, z3];
}

export function transformAabbBounds(
  bounds: BoundingBox3,
  scale: Vec3,
  rotation: Vec3,
  translation: Vec3,
): BoundingBox3 {
  if (!isValidBounds(bounds)) {
    throw new RangeError("bounds must have finite min < max on all axes.");
  }
  if (
    !isFiniteVec3(scale) ||
    scale[0] <= 0 ||
    scale[1] <= 0 ||
    scale[2] <= 0
  ) {
    throw new RangeError("scale must contain positive finite numbers.");
  }
  if (!isFiniteVec3(rotation) || !isFiniteVec3(translation)) {
    throw new RangeError("rotation and translation must be finite vectors.");
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;

  const xs = [bounds.min[0], bounds.max[0]];
  const ys = [bounds.min[1], bounds.max[1]];
  const zs = [bounds.min[2], bounds.max[2]];

  for (const x of xs) {
    for (const y of ys) {
      for (const z of zs) {
        const scaled: Vec3 = [x * scale[0], y * scale[1], z * scale[2]];
        const rotated = rotatePointEulerXYZ(scaled, rotation);
        const px = rotated[0] + translation[0];
        const py = rotated[1] + translation[1];
        const pz = rotated[2] + translation[2];

        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
        minZ = Math.min(minZ, pz);
        maxZ = Math.max(maxZ, pz);
      }
    }
  }

  return Object.freeze({
    min: Object.freeze([minX, minY, minZ]) as Vec3,
    max: Object.freeze([maxX, maxY, maxZ]) as Vec3,
  });
}

export function computeFloorNormalization(
  rawBounds: BoundingBox3,
  preRotation: Vec3,
  uniformScale: number,
): Readonly<{
  normalization: AssetNormalizationSpec;
  normalizedBounds: BoundingBox3;
  dimensions: Vec3;
}> {
  if (!Number.isFinite(uniformScale) || uniformScale <= 0) {
    throw new RangeError("uniformScale must be a positive finite number.");
  }

  const rotatedScaled = transformAabbBounds(
    rawBounds,
    [uniformScale, uniformScale, uniformScale],
    preRotation,
    [0, 0, 0],
  );

  const centerX = (rotatedScaled.min[0] + rotatedScaled.max[0]) / 2;
  const centerZ = (rotatedScaled.min[2] + rotatedScaled.max[2]) / 2;
  const translation: Vec3 = [-centerX, -rotatedScaled.min[1], -centerZ];

  const normalizedBounds = Object.freeze({
    min: Object.freeze([
      rotatedScaled.min[0] + translation[0],
      0,
      rotatedScaled.min[2] + translation[2],
    ]) as Vec3,
    max: Object.freeze([
      rotatedScaled.max[0] + translation[0],
      rotatedScaled.max[1] + translation[1],
      rotatedScaled.max[2] + translation[2],
    ]) as Vec3,
  });

  const dimensions: Vec3 = Object.freeze([
    normalizedBounds.max[0] - normalizedBounds.min[0],
    normalizedBounds.max[1] - normalizedBounds.min[1],
    normalizedBounds.max[2] - normalizedBounds.min[2],
  ]);

  return Object.freeze({
    normalization: Object.freeze({
      preRotation: Object.freeze([...preRotation]) as Vec3,
      uniformScale,
      translation: Object.freeze([...translation]) as Vec3,
    }),
    normalizedBounds,
    dimensions,
  });
}
