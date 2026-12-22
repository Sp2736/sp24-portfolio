import type { Transform } from "../../../../domain";
import type { BoundingBox3, RoomWindowSpec } from "../room/types";
import { transformAabbBounds } from "./normalize";
import type {
  AssetMountKind,
  PlacementValidationIssue,
  PlacementValidationResult,
} from "./types";

const DEFAULT_TOLERANCE = 1e-4;

export function computePlacedWorldBounds(
  normalizedBounds: BoundingBox3,
  transform: Transform,
): BoundingBox3 {
  return transformAabbBounds(
    normalizedBounds,
    transform.scale,
    transform.rotation,
    transform.position,
  );
}

export function validatePlacementInRoom(
  worldBounds: BoundingBox3,
  interiorEnvelope: BoundingBox3,
  mount: AssetMountKind,
  options: Readonly<{
    tolerance?: number;
    windowSpec?: RoomWindowSpec;
    rearWallInteriorZ?: number;
  }> = {},
): PlacementValidationResult {
  const tol = options.tolerance ?? DEFAULT_TOLERANCE;
  const issues: PlacementValidationIssue[] = [];

  if (
    worldBounds.min[0] < interiorEnvelope.min[0] - tol ||
    worldBounds.max[0] > interiorEnvelope.max[0] + tol
  ) {
    issues.push({
      code: "OUT_OF_BOUNDS_X",
      message: `Placed X bounds [${worldBounds.min[0].toFixed(3)}, ${worldBounds.max[0].toFixed(3)}] exceed interior [${interiorEnvelope.min[0]}, ${interiorEnvelope.max[0]}].`,
    });
  }

  if (
    worldBounds.min[2] < interiorEnvelope.min[2] - tol ||
    worldBounds.max[2] > interiorEnvelope.max[2] + tol
  ) {
    issues.push({
      code: "OUT_OF_BOUNDS_Z",
      message: `Placed Z bounds [${worldBounds.min[2].toFixed(3)}, ${worldBounds.max[2].toFixed(3)}] exceed interior [${interiorEnvelope.min[2]}, ${interiorEnvelope.max[2]}].`,
    });
  }

  if (worldBounds.min[1] < interiorEnvelope.min[1] - tol) {
    issues.push({
      code: "FLOOR_PENETRATION",
      message: `Placed object sinks below floor (minY=${worldBounds.min[1].toFixed(3)}).`,
    });
  } else if (mount === "floor" && Math.abs(worldBounds.min[1]) > tol) {
    issues.push({
      code: "FLOOR_FLOATING",
      message: `Floor-mounted object floats above Y=0 (minY=${worldBounds.min[1].toFixed(3)}).`,
    });
  }

  if (worldBounds.max[1] > interiorEnvelope.max[1] + tol) {
    issues.push({
      code: "CEILING_EXCEEDED",
      message: `Placed object exceeds wall height (maxY=${worldBounds.max[1].toFixed(3)} > ${interiorEnvelope.max[1]}).`,
    });
  }

  if (
    mount === "wall" &&
    options.windowSpec &&
    options.rearWallInteriorZ !== undefined
  ) {
    const win = options.windowSpec;
    const winMinX = win.centerX - win.width / 2;
    const winMaxX = win.centerX + win.width / 2;
    const winMinY = win.sillHeight;
    const winMaxY = win.sillHeight + win.height;

    const nearRearWall =
      worldBounds.min[2] <= options.rearWallInteriorZ + 0.15;
    const overlapsX =
      worldBounds.max[0] > winMinX + tol && worldBounds.min[0] < winMaxX - tol;
    const overlapsY =
      worldBounds.max[1] > winMinY + tol && worldBounds.min[1] < winMaxY - tol;

    if (nearRearWall && overlapsX && overlapsY) {
      issues.push({
        code: "WINDOW_INTRUSION",
        message: "Wall-mounted object overlaps rear window opening.",
      });
    }
  }

  return Object.freeze({
    valid: issues.length === 0,
    worldBounds,
    issues: Object.freeze(issues),
  });
}
