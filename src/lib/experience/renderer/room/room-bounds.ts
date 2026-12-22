import type { Vec3 } from "../../../../domain";
import type { BoundingBox3, ProjectedRoomBounds } from "./types";

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function length(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

function normalize(v: Vec3): Vec3 | null {
  const len = length(v);
  if (!Number.isFinite(len) || len <= 1e-8) return null;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function isFiniteVec3(v: Vec3): boolean {
  return (
    Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2])
  );
}

export function computeProjectedRoomBounds(
  bounds: BoundingBox3,
  cameraPosition: Vec3,
  target: Vec3,
): ProjectedRoomBounds | null {
  if (
    !isFiniteVec3(bounds.min) ||
    !isFiniteVec3(bounds.max) ||
    !isFiniteVec3(cameraPosition) ||
    !isFiniteVec3(target)
  ) {
    return null;
  }

  if (
    bounds.max[0] <= bounds.min[0] ||
    bounds.max[1] <= bounds.min[1] ||
    bounds.max[2] <= bounds.min[2]
  ) {
    return null;
  }

  const forward = normalize([
    target[0] - cameraPosition[0],
    target[1] - cameraPosition[1],
    target[2] - cameraPosition[2],
  ]);
  if (!forward) return null;

  const worldUp: Vec3 = [0, 1, 0];
  const right = normalize(cross(forward, worldUp));
  if (!right) return null;

  const up = normalize(cross(right, forward));
  if (!up) return null;

  let maxHalfWidth = 0;
  let maxHalfHeight = 0;
  let minDepth = Number.POSITIVE_INFINITY;
  let maxDepth = Number.NEGATIVE_INFINITY;

  const xs = [bounds.min[0], bounds.max[0]];
  const ys = [bounds.min[1], bounds.max[1]];
  const zs = [bounds.min[2], bounds.max[2]];

  for (const x of xs) {
    for (const y of ys) {
      for (const z of zs) {
        const rel: Vec3 = [x - target[0], y - target[1], z - target[2]];
        const px = Math.abs(dot(rel, right));
        const py = Math.abs(dot(rel, up));
        const depth = dot(
          [x - cameraPosition[0], y - cameraPosition[1], z - cameraPosition[2]],
          forward,
        );
        maxHalfWidth = Math.max(maxHalfWidth, px);
        maxHalfHeight = Math.max(maxHalfHeight, py);
        minDepth = Math.min(minDepth, depth);
        maxDepth = Math.max(maxDepth, depth);
      }
    }
  }

  const projectedWidth = maxHalfWidth * 2;
  const projectedHeight = maxHalfHeight * 2;

  if (
    !Number.isFinite(projectedWidth) ||
    !Number.isFinite(projectedHeight) ||
    projectedWidth <= 0 ||
    projectedHeight <= 0
  ) {
    return null;
  }

  return Object.freeze({
    projectedWidth,
    projectedHeight,
    minDepth,
    maxDepth,
  });
}
