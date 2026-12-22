import type { Vec3 } from "../../../../domain";
import type {
  ArchitecturalBox,
  BoundingBox3,
  RoomPhysicalLayout,
  RoomShellSpec,
} from "./types";

function assertPositiveFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive finite number.`);
  }
}

function boxFromExtents(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  materialRole: ArchitecturalBox["materialRole"],
): ArchitecturalBox {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Box "${id}" has non-positive dimensions.`);
  }
  return Object.freeze({
    id,
    center: Object.freeze([
      (minX + maxX) / 2,
      (minY + maxY) / 2,
      (minZ + maxZ) / 2,
    ]) as Vec3,
    size: Object.freeze([
      maxX - minX,
      maxY - minY,
      maxZ - minZ,
    ]) as Vec3,
    materialRole,
  });
}

function computeEnvelope(boxes: readonly ArchitecturalBox[]): BoundingBox3 {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;

  for (const box of boxes) {
    const hx = box.size[0] / 2;
    const hy = box.size[1] / 2;
    const hz = box.size[2] / 2;
    minX = Math.min(minX, box.center[0] - hx);
    maxX = Math.max(maxX, box.center[0] + hx);
    minY = Math.min(minY, box.center[1] - hy);
    maxY = Math.max(maxY, box.center[1] + hy);
    minZ = Math.min(minZ, box.center[2] - hz);
    maxZ = Math.max(maxZ, box.center[2] + hz);
  }

  return Object.freeze({
    min: Object.freeze([minX, minY, minZ]) as Vec3,
    max: Object.freeze([maxX, maxY, maxZ]) as Vec3,
  });
}

export function validateRoomShellSpec(spec: RoomShellSpec): void {
  assertPositiveFinite(spec.interiorWidth, "interiorWidth");
  assertPositiveFinite(spec.interiorDepth, "interiorDepth");
  assertPositiveFinite(spec.wallHeight, "wallHeight");
  assertPositiveFinite(spec.wallThickness, "wallThickness");
  assertPositiveFinite(spec.baseThickness, "baseThickness");
  assertPositiveFinite(spec.floorFinishThickness, "floorFinishThickness");
  assertPositiveFinite(spec.plinthLip, "plinthLip");
  assertPositiveFinite(spec.skirtingHeight, "skirtingHeight");
  assertPositiveFinite(spec.skirtingThickness, "skirtingThickness");
  assertPositiveFinite(spec.plankCount, "plankCount");
  assertPositiveFinite(spec.plankSeamWidth, "plankSeamWidth");

  if (!Number.isInteger(spec.plankCount) || spec.plankCount < 1) {
    throw new RangeError("plankCount must be a positive integer.");
  }

  if (spec.floorFinishThickness >= spec.baseThickness) {
    throw new RangeError("floorFinishThickness must be less than baseThickness.");
  }

  const { window: win } = spec;
  if (!Number.isFinite(win.centerX)) {
    throw new RangeError("window.centerX must be finite.");
  }
  assertPositiveFinite(win.width, "window.width");
  assertPositiveFinite(win.height, "window.height");
  assertPositiveFinite(win.sillHeight, "window.sillHeight");
  assertPositiveFinite(win.frameWidth, "window.frameWidth");
  assertPositiveFinite(win.sillDepth, "window.sillDepth");
  assertPositiveFinite(win.sillThickness, "window.sillThickness");

  const halfW = spec.interiorWidth / 2;
  const winMinX = win.centerX - win.width / 2;
  const winMaxX = win.centerX + win.width / 2;
  const winMaxY = win.sillHeight + win.height;

  if (winMinX <= -halfW + win.frameWidth || winMaxX >= halfW - win.frameWidth) {
    throw new RangeError(
      "Window clear opening must sit strictly inside the interior rear wall width.",
    );
  }
  if (winMaxY >= spec.wallHeight) {
    throw new RangeError("Window head height must be less than wallHeight.");
  }
  if (win.frameWidth * 2 >= win.width || win.frameWidth * 2 >= win.height) {
    throw new RangeError("Window frameWidth is too large for opening dimensions.");
  }
  if (spec.skirtingHeight >= win.sillHeight) {
    throw new RangeError("skirtingHeight must be less than window.sillHeight.");
  }
}

export function buildRoomPhysicalLayout(
  spec: RoomShellSpec,
): RoomPhysicalLayout {
  validateRoomShellSpec(spec);

  const halfW = spec.interiorWidth / 2;
  const halfD = spec.interiorDepth / 2;
  const t = spec.wallThickness;
  const lip = spec.plinthLip;

  const outerMinX = -halfW - t;
  const outerMinZ = -halfD - t;

  // Foundation plinth + floor subbase below Y=0
  const floorTopY = 0;
  const plankThickness = 0.004;
  const subbaseTopY = -plankThickness;
  const finishBottomY = -spec.floorFinishThickness;
  const plinthBottomY = -spec.baseThickness;

  const foundation: ArchitecturalBox[] = [
    boxFromExtents(
      "plinth-base",
      outerMinX - lip,
      halfW + lip,
      plinthBottomY,
      finishBottomY,
      outerMinZ - lip,
      halfD + lip,
      "foundation-limestone",
    ),
    boxFromExtents(
      "floor-subbase",
      outerMinX,
      halfW,
      finishBottomY,
      subbaseTopY,
      outerMinZ,
      halfD,
      "floor-subbase",
    ),
  ];

  // Restrained plank strips across interior floor flush at Y=0
  const finishes: ArchitecturalBox[] = [];
  const totalPlankSpan = spec.interiorDepth;
  const totalSeamSpan = spec.plankSeamWidth * (spec.plankCount - 1);
  const plankDepth = (totalPlankSpan - totalSeamSpan) / spec.plankCount;
  if (plankDepth <= 0) {
    throw new RangeError("Plank seam width exceeds interior depth.");
  }

  for (let i = 0; i < spec.plankCount; i += 1) {
    const zStart = -halfD + i * (plankDepth + spec.plankSeamWidth);
    const zEnd = zStart + plankDepth;
    finishes.push(
      boxFromExtents(
        `floor-plank-${i}`,
        -halfW,
        halfW,
        subbaseTopY,
        floorTopY,
        zStart,
        zEnd,
        "floor-timber",
      ),
    );
  }

  // Skirting trims inside rear & side walls with clean corner butt-joint
  finishes.push(
    boxFromExtents(
      "skirting-rear",
      -halfW,
      halfW,
      0,
      spec.skirtingHeight,
      -halfD,
      -halfD + spec.skirtingThickness,
      "skirting-trim",
    ),
    boxFromExtents(
      "skirting-side",
      -halfW,
      -halfW + spec.skirtingThickness,
      0,
      spec.skirtingHeight,
      -halfD + spec.skirtingThickness,
      halfD,
      "skirting-trim",
    ),
  );

  // Segmented rear wall around window aperture + clean L-corner side wall
  const { window: win } = spec;
  const winMinX = win.centerX - win.width / 2;
  const winMaxX = win.centerX + win.width / 2;
  const winMinY = win.sillHeight;
  const winMaxY = win.sillHeight + win.height;

  const walls: ArchitecturalBox[] = [
    boxFromExtents(
      "wall-rear-left",
      outerMinX,
      winMinX,
      0,
      spec.wallHeight,
      outerMinZ,
      -halfD,
      "wall-plaster",
    ),
    boxFromExtents(
      "wall-rear-right",
      winMaxX,
      halfW,
      0,
      spec.wallHeight,
      outerMinZ,
      -halfD,
      "wall-plaster",
    ),
    boxFromExtents(
      "wall-rear-sill-band",
      winMinX,
      winMaxX,
      0,
      winMinY,
      outerMinZ,
      -halfD,
      "wall-plaster",
    ),
    boxFromExtents(
      "wall-rear-header",
      winMinX,
      winMaxX,
      winMaxY,
      spec.wallHeight,
      outerMinZ,
      -halfD,
      "wall-plaster",
    ),
    boxFromExtents(
      "wall-side-left",
      outerMinX,
      -halfW,
      0,
      spec.wallHeight,
      -halfD,
      halfD,
      "wall-plaster",
    ),
  ];

  // Recessed window frame, vertical mullion, stone/timber sill, and glazing
  const frameDepthMinZ = -halfD - t * 0.72;
  const frameDepthMaxZ = -halfD - t * 0.28;
  const fw = win.frameWidth;
  const mullionHalfW = 0.015;

  const windowFrame: ArchitecturalBox[] = [
    boxFromExtents(
      "window-frame-left",
      winMinX,
      winMinX + fw,
      winMinY,
      winMaxY,
      frameDepthMinZ,
      frameDepthMaxZ,
      "window-frame",
    ),
    boxFromExtents(
      "window-frame-right",
      winMaxX - fw,
      winMaxX,
      winMinY,
      winMaxY,
      frameDepthMinZ,
      frameDepthMaxZ,
      "window-frame",
    ),
    boxFromExtents(
      "window-frame-top",
      winMinX + fw,
      winMaxX - fw,
      winMaxY - fw,
      winMaxY,
      frameDepthMinZ,
      frameDepthMaxZ,
      "window-frame",
    ),
    boxFromExtents(
      "window-frame-bottom",
      winMinX + fw,
      winMaxX - fw,
      winMinY,
      winMinY + fw,
      frameDepthMinZ,
      frameDepthMaxZ,
      "window-frame",
    ),
    boxFromExtents(
      "window-mullion-center",
      win.centerX - mullionHalfW,
      win.centerX + mullionHalfW,
      winMinY + fw,
      winMaxY - fw,
      frameDepthMinZ + 0.01,
      frameDepthMaxZ - 0.01,
      "window-frame",
    ),
    boxFromExtents(
      "window-sill",
      winMinX - 0.02,
      winMaxX + 0.02,
      winMinY - win.sillThickness,
      winMinY,
      outerMinZ,
      outerMinZ + win.sillDepth,
      "window-sill",
    ),
  ];

  const glazingCenterZ = (frameDepthMinZ + frameDepthMaxZ) / 2;
  const glazing = boxFromExtents(
    "window-glazing",
    winMinX + fw,
    winMaxX - fw,
    winMinY + fw,
    winMaxY - fw,
    glazingCenterZ - 0.006,
    glazingCenterZ + 0.006,
    "window-glazing",
  );

  const allBoxes = [
    ...foundation,
    ...walls,
    ...windowFrame,
    glazing,
    ...finishes,
  ];
  const bounds = computeEnvelope(allBoxes);

  const interiorEnvelope: BoundingBox3 = Object.freeze({
    min: Object.freeze([
      -halfW + spec.skirtingThickness,
      0,
      -halfD + spec.skirtingThickness,
    ]) as Vec3,
    max: Object.freeze([halfW, spec.wallHeight, halfD]) as Vec3,
  });

  return Object.freeze({
    foundation: Object.freeze(foundation),
    walls: Object.freeze(walls),
    windowFrame: Object.freeze(windowFrame),
    glazing,
    finishes: Object.freeze(finishes),
    bounds,
    interiorEnvelope,
  });
}
