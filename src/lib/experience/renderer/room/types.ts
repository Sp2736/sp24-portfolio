import type { LightingPreset, Vec3 } from "../../../../domain";

export type RoomWindowSpec = Readonly<{
  centerX: number;
  width: number;
  height: number;
  sillHeight: number;
  frameWidth: number;
  sillDepth: number;
  sillThickness: number;
}>;

export type RoomShellSpec = Readonly<{
  interiorWidth: number;
  interiorDepth: number;
  wallHeight: number;
  wallThickness: number;
  baseThickness: number;
  floorFinishThickness: number;
  plinthLip: number;
  skirtingHeight: number;
  skirtingThickness: number;
  plankCount: number;
  plankSeamWidth: number;
  window: RoomWindowSpec;
}>;

export type ArchitecturalMaterialRole =
  | "foundation-limestone"
  | "floor-subbase"
  | "floor-timber"
  | "wall-plaster"
  | "skirting-trim"
  | "window-frame"
  | "window-sill"
  | "window-glazing";

export type ArchitecturalBox = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  materialRole: ArchitecturalMaterialRole;
}>;

export type BoundingBox3 = Readonly<{
  min: Vec3;
  max: Vec3;
}>;

export type RoomPhysicalLayout = Readonly<{
  foundation: readonly ArchitecturalBox[];
  walls: readonly ArchitecturalBox[];
  windowFrame: readonly ArchitecturalBox[];
  glazing: ArchitecturalBox;
  finishes: readonly ArchitecturalBox[];
  bounds: BoundingBox3;
  interiorEnvelope: BoundingBox3;
}>;

export type ProjectedRoomBounds = Readonly<{
  projectedWidth: number;
  projectedHeight: number;
  minDepth: number;
  maxDepth: number;
}>;

export type RoomLightingConfig = Readonly<{
  preset: LightingPreset;
  background: string;
  glazingColor: string;
  ambientColor: string;
  ambientIntensity: number;
  hemisphereSky: string;
  hemisphereGround: string;
  hemisphereIntensity: number;
  keyColor: string;
  keyIntensity: number;
  keyPosition: Vec3;
  fillColor: string;
  fillIntensity: number;
  fillPosition: Vec3;
}>;
