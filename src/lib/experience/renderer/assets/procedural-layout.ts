import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "../room/types";
import { transformAabbBounds } from "./normalize";
import type { AssetMountKind, PilotFallbackKey } from "./types";

export type ProceduralMaterialRole =
  | "wood"
  | "wood-dark"
  | "linen"
  | "blanket"
  | "steel"
  | "board"
  | "pad"
  | "screen";

export type ProceduralBoxPart = Readonly<{
  id: string;
  kind: "box";
  size: Vec3;
  position: Vec3;
  rotation: Vec3;
  materialRole: ProceduralMaterialRole;
}>;

export type ProceduralCylinderPart = Readonly<{
  id: string;
  kind: "cylinder";
  radius: number;
  height: number;
  radialSegments: number;
  position: Vec3;
  rotation: Vec3;
  materialRole: ProceduralMaterialRole;
}>;

export type ProceduralPart = ProceduralBoxPart | ProceduralCylinderPart;

export type ProceduralSpecKey = Exclude<
  PilotFallbackKey,
  "bedroom-wardrobe" | "bedroom-bench" | "bedroom-left-storage"
>;

export type ProceduralModelSpec = Readonly<{
  objectId: ProceduralSpecKey;
  mount: AssetMountKind;
  facing: "+z" | "-z" | "+x" | "-x";
  parts: readonly ProceduralPart[];
}>;

export type ProceduralModelMetrics = Readonly<{
  objectId: ProceduralSpecKey;
  meshCount: number;
  triangleCount: number;
  bounds: BoundingBox3;
  dimensions: Vec3;
}>;

const NO_ROT: Vec3 = Object.freeze([0, 0, 0]);
const Z_TO_X_ROT: Vec3 = Object.freeze([0, 0, Math.PI / 2]);

function box(
  id: string,
  size: Vec3,
  position: Vec3,
  materialRole: ProceduralMaterialRole,
  rotation: Vec3 = NO_ROT,
): ProceduralBoxPart {
  return Object.freeze({
    id,
    kind: "box",
    size: Object.freeze([...size]) as Vec3,
    position: Object.freeze([...position]) as Vec3,
    rotation: Object.freeze([...rotation]) as Vec3,
    materialRole,
  });
}

function cyl(
  id: string,
  radius: number,
  height: number,
  radialSegments: number,
  position: Vec3,
  materialRole: ProceduralMaterialRole,
  rotation: Vec3 = NO_ROT,
): ProceduralCylinderPart {
  return Object.freeze({
    id,
    kind: "cylinder",
    radius,
    height,
    radialSegments,
    position: Object.freeze([...position]) as Vec3,
    rotation: Object.freeze([...rotation]) as Vec3,
    materialRole,
  });
}

/**
 * Single source of truth for the seven temporary original procedural pilot
 * models. Both R3F rendering (asset-fallback.tsx) and pure layout/geometry
 * tests consume these exact part specifications.
 *
 * Units: metres, right-handed Y-up, Euler XYZ radians, floor pivot at Y = 0.
 */
export const PILOT_PROCEDURAL_SPECS: Readonly<
  Record<ProceduralSpecKey, ProceduralModelSpec>
> = Object.freeze({
  bed: Object.freeze({
    objectId: "bed",
    mount: "floor",
    facing: "+z",
    parts: Object.freeze([
      // Grounded legs (Y: 0 -> 0.12)
      box("leg-rl", [0.06, 0.12, 0.06], [-0.42, 0.06, -0.92], "wood-dark"),
      box("leg-rr", [0.06, 0.12, 0.06], [0.42, 0.06, -0.92], "wood-dark"),
      box("leg-fl", [0.06, 0.12, 0.06], [-0.42, 0.06, 0.92], "wood-dark"),
      box("leg-fr", [0.06, 0.12, 0.06], [0.42, 0.06, 0.92], "wood-dark"),
      // Platform timber frame (Y: 0.12 -> 0.28)
      box("frame", [0.95, 0.16, 2.0], [0, 0.2, 0], "wood"),
      // Headboard at rear -Z end (Y: 0.28 -> 0.65)
      box("headboard", [0.95, 0.37, 0.08], [0, 0.465, -0.96], "wood-dark"),
      // Mattress resting flush on frame (Y: 0.28 -> 0.46)
      box("mattress", [0.88, 0.18, 1.88], [0, 0.37, 0.02], "linen"),
      // Blanket covering foot/mid section (Y: 0.45 -> 0.49)
      box("blanket", [0.9, 0.04, 1.18], [0, 0.47, 0.36], "blanket"),
      // Pillow seated flush on mattress top (Y: 0.46 -> 0.55)
      box("pillow", [0.56, 0.09, 0.34], [0, 0.505, -0.68], "linen"),
    ]),
  }),

  nightstand: Object.freeze({
    objectId: "nightstand",
    mount: "floor",
    facing: "+z",
    parts: Object.freeze([
      // Carcass shifted -0.005 in Z so drawer fronts stay centered in D = 0.43
      box("leg-rl", [0.04, 0.1, 0.04], [-0.19, 0.05, -0.17], "wood-dark"),
      box("leg-rr", [0.04, 0.1, 0.04], [0.19, 0.05, -0.17], "wood-dark"),
      box("leg-fl", [0.04, 0.1, 0.04], [-0.19, 0.05, 0.16], "wood-dark"),
      box("leg-fr", [0.04, 0.1, 0.04], [0.19, 0.05, 0.16], "wood-dark"),
      box("carcass", [0.46, 0.39, 0.42], [0, 0.295, -0.005], "wood"),
      box("top-slab", [0.46, 0.03, 0.42], [0, 0.505, -0.005], "wood-dark"),
      box("drawer-top", [0.38, 0.15, 0.01], [0, 0.385, 0.21], "wood-dark"),
      box("drawer-bottom", [0.38, 0.15, 0.01], [0, 0.205, 0.21], "wood-dark"),
    ]),
  }),

  "classroom-desk": Object.freeze({
    objectId: "classroom-desk",
    mount: "floor",
    // Integrated bench sits on +Z side facing desk & whiteboard at -Z
    facing: "-z",
    parts: Object.freeze([
      // Grounded side steel tie bars (Y: 0 -> 0.04, Z: -0.46 -> 0.42)
      box("tie-l", [0.04, 0.04, 0.88], [-0.52, 0.02, -0.02], "steel"),
      box("tie-r", [0.04, 0.04, 0.88], [0.52, 0.02, -0.02], "steel"),
      // Desk steel legs resting on tie bars (Y: 0.04 -> 0.71)
      box("desk-leg-rl", [0.04, 0.67, 0.04], [-0.52, 0.375, -0.42], "steel"),
      box("desk-leg-rr", [0.04, 0.67, 0.04], [0.52, 0.375, -0.42], "steel"),
      box("desk-leg-fl", [0.04, 0.67, 0.04], [-0.52, 0.375, 0.0], "steel"),
      box("desk-leg-fr", [0.04, 0.67, 0.04], [0.52, 0.375, 0.0], "steel"),
      // Modesty stretcher connecting front desk legs
      box("desk-crossbar", [1.0, 0.04, 0.03], [0, 0.24, -0.42], "steel"),
      // Writing tabletop (Y: 0.71 -> 0.75, Z: -0.46 -> 0.04)
      box("desktop", [1.15, 0.04, 0.5], [0, 0.73, -0.21], "wood"),
      // Integrated bench legs resting on tie bars (Y: 0.04 -> 0.43)
      box("bench-leg-fl", [0.04, 0.39, 0.04], [-0.52, 0.235, 0.22], "steel"),
      box("bench-leg-fr", [0.04, 0.39, 0.04], [0.52, 0.235, 0.22], "steel"),
      box("bench-leg-rl", [0.04, 0.39, 0.04], [-0.52, 0.235, 0.4], "steel"),
      box("bench-leg-rr", [0.04, 0.39, 0.04], [0.52, 0.235, 0.4], "steel"),
      // Integrated bench seat plank (Y: 0.43 -> 0.46, Z: 0.18 -> 0.46)
      box("bench-seat", [1.12, 0.03, 0.28], [0, 0.445, 0.32], "wood-dark"),
    ]),
  }),

  whiteboard: Object.freeze({
    objectId: "whiteboard",
    mount: "floor",
    facing: "+z",
    parts: Object.freeze([
      // Freestanding grounded steel feet (Y: 0 -> 0.04, Z: -0.20 -> +0.20)
      box("foot-l", [0.05, 0.04, 0.4], [-0.69, 0.02, 0], "steel"),
      box("foot-r", [0.05, 0.04, 0.4], [0.69, 0.02, 0], "steel"),
      // Vertical steel uprights resting flush on feet (Y: 0.04 -> 1.88)
      box("upright-l", [0.04, 1.84, 0.04], [-0.69, 0.96, 0], "steel"),
      box("upright-r", [0.04, 1.84, 0.04], [0.69, 0.96, 0], "steel"),
      // Lower tie crossbar connecting left and right uprights
      box("crossbar", [1.34, 0.04, 0.03], [0, 0.3, 0], "steel"),
      // Backing frame spanning uprights (Y: 0.95 -> 1.90, X: -0.75 -> +0.75)
      box("frame", [1.5, 0.95, 0.036], [0, 1.425, 0], "steel"),
      // Plain muted writing face (Z: 0.018 -> 0.026)
      box("board-face", [1.42, 0.87, 0.008], [0, 1.425, 0.022], "board"),
      // Marker tray flush on front lower frame (Z: 0.018 -> 0.078)
      box("marker-tray", [0.9, 0.025, 0.06], [0, 0.9625, 0.048], "steel"),
    ]),
  }),

  "lab-workstation": Object.freeze({
    objectId: "lab-workstation",
    mount: "floor",
    facing: "+z",
    parts: Object.freeze([
      // Steel frame legs (Y: 0 -> 0.71)
      box("leg-rl", [0.05, 0.71, 0.05], [-0.6, 0.355, -0.28], "steel"),
      box("leg-rr", [0.05, 0.71, 0.05], [0.6, 0.355, -0.28], "steel"),
      box("leg-fl", [0.05, 0.71, 0.05], [-0.6, 0.355, 0.28], "steel"),
      box("leg-fr", [0.05, 0.71, 0.05], [0.6, 0.355, 0.28], "steel"),
      // Rear stretcher tying frame
      box("crossbar", [1.15, 0.04, 0.03], [0, 0.26, -0.28], "steel"),
      // Tabletop (Y: 0.71 -> 0.75)
      box("desktop", [1.3, 0.04, 0.68], [0, 0.73, 0], "wood"),
      // Grounded neutral workstation chassis under right bay (Y: 0 -> 0.42)
      box("chassis", [0.2, 0.42, 0.4], [0.42, 0.21, -0.06], "pad"),
      // Monitor base flush on tabletop (Y: 0.75 -> 0.77)
      box("monitor-base", [0.24, 0.02, 0.18], [0, 0.76, -0.18], "steel"),
      // Monitor neck connecting base to panel (Y: 0.77 -> 0.95)
      box("monitor-stand", [0.06, 0.18, 0.05], [0, 0.86, -0.18], "steel"),
      // Plain neutral monitor panel (Y: 0.82 -> 1.18)
      box("monitor-panel", [0.58, 0.36, 0.03], [0, 1.0, -0.15], "screen"),
      // Neutral keyboard slab flush on tabletop (Y: 0.75 -> 0.77)
      box("keyboard", [0.38, 0.02, 0.14], [0, 0.76, 0.14], "pad"),
    ]),
  }),

  "training-bench": Object.freeze({
    objectId: "training-bench",
    mount: "floor",
    facing: "+z",
    parts: Object.freeze([
      // Grounded end stabilizer feet (Y: 0 -> 0.04)
      box("foot-l", [0.08, 0.04, 0.36], [-0.44, 0.02, 0], "steel"),
      box("foot-r", [0.08, 0.04, 0.36], [0.44, 0.02, 0], "steel"),
      // Support posts connecting feet to spine (Y: 0.04 -> 0.35)
      box("post-l", [0.05, 0.31, 0.05], [-0.44, 0.195, 0], "steel"),
      box("post-r", [0.05, 0.31, 0.05], [0.44, 0.195, 0], "steel"),
      // Steel spine beam (Y: 0.35 -> 0.39)
      box("spine", [0.96, 0.04, 0.06], [0, 0.37, 0], "steel"),
      // Padded bench top seated flush on spine (Y: 0.39 -> 0.46)
      box("pad", [1.15, 0.07, 0.32], [0, 0.425, 0], "pad"),
    ]),
  }),

  weights: Object.freeze({
    objectId: "weights",
    mount: "floor",
    facing: "+z",
    parts: Object.freeze([
      // Left dumbbell centered at x=-0.18, y=0.075 (exact floor contact for r=0.075)
      cyl("dl-handle", 0.018, 0.22, 10, [-0.18, 0.075, 0], "steel", Z_TO_X_ROT),
      cyl("dl-plate-l", 0.075, 0.06, 12, [-0.3, 0.075, 0], "pad", Z_TO_X_ROT),
      cyl("dl-plate-r", 0.075, 0.06, 12, [-0.06, 0.075, 0], "pad", Z_TO_X_ROT),
      // Right dumbbell centered at x=+0.18, y=0.075
      cyl("dr-handle", 0.018, 0.22, 10, [0.18, 0.075, 0], "steel", Z_TO_X_ROT),
      cyl("dr-plate-l", 0.075, 0.06, 12, [0.06, 0.075, 0], "pad", Z_TO_X_ROT),
      cyl("dr-plate-r", 0.075, 0.06, 12, [0.3, 0.075, 0], "pad", Z_TO_X_ROT),
    ]),
  }),
});

/**
 * Computes conservative local AABB for a single primitive part, handling
 * rotation via 8-corner transformation of its unrotated bounding box.
 */
export function computePartBounds(part: ProceduralPart): BoundingBox3 {
  let localBox: BoundingBox3;
  if (part.kind === "box") {
    const hx = part.size[0] / 2;
    const hy = part.size[1] / 2;
    const hz = part.size[2] / 2;
    localBox = {
      min: [-hx, -hy, -hz],
      max: [hx, hy, hz],
    };
  } else {
    const r = part.radius;
    const hy = part.height / 2;
    localBox = {
      min: [-r, -hy, -r],
      max: [r, hy, r],
    };
  }
  return transformAabbBounds(localBox, [1, 1, 1], part.rotation, part.position);
}

/**
 * Computes conservative union AABB across all parts of a procedural composite.
 */
export function computeProceduralModelBounds(
  parts: readonly ProceduralPart[],
): BoundingBox3 {
  if (parts.length === 0) {
    throw new RangeError("Procedural model must contain at least one part.");
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;

  for (const part of parts) {
    const b = computePartBounds(part);
    minX = Math.min(minX, b.min[0]);
    minY = Math.min(minY, b.min[1]);
    minZ = Math.min(minZ, b.min[2]);
    maxX = Math.max(maxX, b.max[0]);
    maxY = Math.max(maxY, b.max[1]);
    maxZ = Math.max(maxZ, b.max[2]);
  }

  const snapZero = (n: number) => (Math.abs(n) < 1e-12 ? 0 : n);

  return Object.freeze({
    min: Object.freeze([snapZero(minX), snapZero(minY), snapZero(minZ)]) as Vec3,
    max: Object.freeze([snapZero(maxX), snapZero(maxY), snapZero(maxZ)]) as Vec3,
  });
}

export function estimateProceduralModelTriangles(
  parts: readonly ProceduralPart[],
): number {
  let total = 0;
  for (const part of parts) {
    if (part.kind === "box") {
      total += 12;
    } else {
      // Closed cylinder: 2 * segs side tris + 2 * segs cap tris
      total += 4 * part.radialSegments;
    }
  }
  return total;
}

export function getProceduralModelMetrics(
  objectId: ProceduralSpecKey,
): ProceduralModelMetrics {
  const spec = PILOT_PROCEDURAL_SPECS[objectId];
  const bounds = computeProceduralModelBounds(spec.parts);
  const dimensions: Vec3 = Object.freeze([
    bounds.max[0] - bounds.min[0],
    bounds.max[1] - bounds.min[1],
    bounds.max[2] - bounds.min[2],
  ]);
  return Object.freeze({
    objectId,
    meshCount: spec.parts.length,
    triangleCount: estimateProceduralModelTriangles(spec.parts),
    bounds,
    dimensions,
  });
}
