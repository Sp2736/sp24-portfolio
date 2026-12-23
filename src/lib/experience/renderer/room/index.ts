export {
  buildBedroomPhysicalLayout,
  findWallSegmentOverlaps,
} from "./bedroom-layout";
export type {
  BedroomBoxSegment,
  BedroomMountAnchor,
  BedroomPhysicalLayout,
} from "./bedroom-layout";
export {
  BEDROOM_INTERIOR_ENVELOPE,
  BEDROOM_PALETTE,
  BEDROOM_PROFILE_SPEC,
  BEDROOM_TEXTURES,
  bedroomLocalToStage,
  isBedroomChapterId,
  isBedroomRoomId,
} from "./bedroom-profile";
export type {
  BedroomMeasurementStatus,
  BedroomProfileSpec,
  BedroomWallOpeningSpec,
} from "./bedroom-profile";
export {
  buildClassroomPhysicalLayout,
  CLASSROOM_INTERIOR_ENVELOPE,
  CLASSROOM_NORMALIZED_HULL,
  CLASSROOM_PALETTE,
  CLASSROOM_PROFILE_SPEC,
  CLASSROOM_WINDOW_BAYS,
  findClassroomWallOverlaps,
  isClassroomChapterId,
  isClassroomRoomId,
} from "./classroom-profile";
export type {
  ClassroomBoxSegment,
  ClassroomPhysicalLayout,
  ClassroomProfileSpec,
  ClassroomWindowBay,
} from "./classroom-profile";
export {
  buildCommutePhysicalLayout,
  COMMUTE_INTERIOR_ENVELOPE,
  COMMUTE_PALETTE,
  COMMUTE_PROFILE_SPEC,
  COMMUTE_ROUTE_CONTEXT,
  COMMUTE_TEXTURES,
  findCommuteWallOverlaps,
  isCommuteChapterId,
  isCommuteRoomId,
} from "./commute-profile";
export type {
  CommuteBoxSegment,
  CommutePhysicalLayout,
  CommuteProfileSpec,
  CommuteWindowBay,
} from "./commute-profile";
export {
  buildGymPhysicalLayout,
  findGymWallOverlaps,
  GYM_FLOOR_ZONES,
  GYM_INTERIOR_ENVELOPE,
  GYM_NORMALIZED_HULL,
  GYM_PALETTE,
  GYM_PROFILE_SPEC,
  GYM_WINDOW_BAYS,
  isGymChapterId,
  isGymRoomId,
} from "./gym-profile";
export type {
  GymBoxSegment,
  GymPhysicalLayout,
  GymProfileSpec,
  GymWindowBay,
} from "./gym-profile";
export {
  buildLaboratoryPhysicalLayout,
  findLaboratoryWallOverlaps,
  isLaboratoryChapterId,
  isLaboratoryRoomId,
  LABORATORY_AC_POSITION,
  LABORATORY_ENCLOSURE_POSITION,
  LABORATORY_INTERIOR_ENVELOPE,
  LABORATORY_NORMALIZED_HULL,
  LABORATORY_NOTICEBOARD_POSITION,
  LABORATORY_PALETTE,
  LABORATORY_PROFILE_SPEC,
  LABORATORY_WHITEBOARD_POSITION,
  LABORATORY_WINDOW_BAYS,
} from "./laboratory-profile";
export type {
  LaboratoryBoxSegment,
  LaboratoryPhysicalLayout,
  LaboratoryProfileSpec,
  LaboratoryWindowBay,
} from "./laboratory-profile";
export {
  buildLibraryPhysicalLayout,
  findLibraryWallOverlaps,
  isLibraryChapterId,
  isLibraryRoomId,
  LIBRARY_BOOK_PALETTE,
  LIBRARY_INTERIOR_ENVELOPE,
  LIBRARY_NORMALIZED_HULL,
  LIBRARY_PALETTE,
  LIBRARY_PROFILE_SPEC,
  LIBRARY_WINDOW_BAYS,
} from "./library-profile";
export type {
  LibraryBoxSegment,
  LibraryPhysicalLayout,
  LibraryProfileSpec,
  LibraryWindowBay,
} from "./library-profile";
export {
  buildWorkspacePhysicalLayout,
  findWorkspaceWallOverlaps,
  isWorkspaceChapterId,
  isWorkspaceRoomId,
  WORKSPACE_INTERIOR_ENVELOPE,
  WORKSPACE_NORMALIZED_HULL,
  WORKSPACE_PALETTE,
  WORKSPACE_PROFILE_SPEC,
} from "./workspace-profile";
export type {
  WorkspaceBoxSegment,
  WorkspacePhysicalLayout,
  WorkspaceProfileSpec,
} from "./workspace-profile";
export {
  COMMUTE_PROFILE_TIMING,
  interpolateDeckDimensions,
  PROFILE_DIMENSIONS,
} from "./profile-transition";
export type {
  ProfileDeckDimensions,
  StageProfileKind,
} from "./profile-transition";
export { resolveRoomLightingPreset } from "./lighting-presets";
export {
  auditPilotVerticalSlice,
  computeAabbOverlap,
  PILOT_CHAPTER_IDS,
} from "./pilot-layout-audit";
export type {
  AabbOverlap,
  PilotChapterAudit,
  PilotVerticalSliceAudit,
} from "./pilot-layout-audit";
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
