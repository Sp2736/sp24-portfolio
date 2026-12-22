export { resolveRoomLightingPreset } from "./lighting-presets";
export { computeProjectedRoomBounds } from "./room-bounds";
export { buildRoomPhysicalLayout, validateRoomShellSpec } from "./room-layout";
export { PERMANENT_ROOM_SPEC, ROOM_CAMERA_SPEC } from "./room-spec";
export type {
  ArchitecturalBox,
  ArchitecturalMaterialRole,
  BoundingBox3,
  ProjectedRoomBounds,
  RoomLightingConfig,
  RoomPhysicalLayout,
  RoomShellSpec,
  RoomWindowSpec,
} from "./types";
