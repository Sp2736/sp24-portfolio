export {
  BEDROOM_COMPOSITE_SPECS,
  BEDROOM_OBJECT_IDS,
  getBedroomDescriptor,
} from "./bedroom-model-specs";
export type {
  BedroomCompositeSpec,
  BedroomObjectId,
} from "./bedroom-model-specs";
export {
  CLASSROOM_FAN_REV_PER_SEC,
  isClassroomAmbientActive,
  sampleFanAngleRad,
  sampleLecturerArmAngle,
  sampleRaisedHandAngle,
} from "./classroom-ambient";
export {
  CLASSROOM_BANK_Z,
  CLASSROOM_BANKS,
  CLASSROOM_CHAIR_SIZE,
  CLASSROOM_DESK_SIZE,
  CLASSROOM_FAN_POSITIONS,
  CLASSROOM_INTERNAL_AISLE_Z,
  CLASSROOM_LECTERN_POSITION,
  CLASSROOM_LECTURER_POSITION,
  CLASSROOM_ROW_X,
  CLASSROOM_ROWS,
  CLASSROOM_SEAT_SLOTS,
  CLASSROOM_STATIONS,
  getClassroomSeatSlotById,
  validateClassroomLayout,
} from "./classroom-layout";
export type {
  ClassroomBankId,
  ClassroomRowId,
  ClassroomSeatSide,
  ClassroomSeatSlot,
  ClassroomStationSpec,
} from "./classroom-layout";
export {
  CLASSROOM_LECTURER,
  CLASSROOM_STUDENTS,
  getStudentBySlotId,
  validateClassroomPeople,
} from "./classroom-people";
export type { StudentActivity, StudentSpec } from "./classroom-people";
export {
  COMMUTE_CUE_CYCLES,
  COMMUTE_PARALLAX_SPEEDS,
  COMMUTE_ROW_STAGGER_MS,
  isCommuteAmbientActive,
  sampleAmbientCue,
  sampleParallaxOffset,
} from "./commute-ambient";
export type { AmbientCueKind, AmbientCueSample } from "./commute-ambient";
export {
  COMMUTE_PASSENGERS,
  getPassengerBySlotId,
  validatePassengerManifest,
} from "./commute-passengers";
export type {
  PassengerActivity,
  PassengerGroupId,
  PassengerSpec,
} from "./commute-passengers";
export {
  COACH_AISLE_CLEAR_WIDTH_Z,
  COACH_COLUMN_POSITIONS_Z,
  COACH_COLUMNS,
  COACH_ROW_POSITIONS_X,
  COACH_ROWS,
  COACH_SEAT_ENVELOPE,
  COACH_SEAT_SLOTS,
  getSeatSlotById,
  validateCoachSeatLayout,
} from "./commute-seat-layout";
export type {
  CoachBank,
  CoachRowId,
  CoachSeatColumn,
  CoachSeatSlot,
} from "./commute-seat-layout";
export {
  isLaboratoryAmbientActive,
  LAB_FAN_REV_PER_SEC,
  sampleLabFanAngleRad,
  sampleMentorArmAngle,
  sampleTypingWristOffset,
} from "./laboratory-ambient";
export {
  getLabStationSlotById,
  LAB_AISLE_A_WIDTH_Z,
  LAB_AISLE_B_WIDTH_Z,
  LAB_BENCH_SPECS,
  LAB_CHAIR_BASE_RADIUS,
  LAB_CHAIR_SEAT_TOP_Y,
  LAB_FAN_POSITIONS,
  LAB_INSTRUCTOR_CHAIR_POS,
  LAB_INSTRUCTOR_DESK_POS,
  LAB_ISLAND_X,
  LAB_MENTOR_POSITION,
  LAB_PERIMETER_X,
  LAB_PROJECTOR_POSITION,
  LAB_STATION_SLOTS,
  LAB_TUBE_X_POSITIONS,
  validateLaboratoryLayout,
} from "./laboratory-layout";
export type { LabBankId, LabStationSlot } from "./laboratory-layout";
export {
  getLabStudentBySlotId,
  LAB_MENTOR,
  LAB_STUDENTS,
  validateLaboratoryPeople,
} from "./laboratory-people";
export type { LabActivity, LabStudentSpec } from "./laboratory-people";
export {
  getLabScreenVariant,
  isActiveLabScreenVariant,
  LAB_SCREEN_VARIANTS,
} from "./laboratory-screens";
export type { LabScreenVariant } from "./laboratory-screens";
export {
  isWorkspaceAmbientActive,
  sampleWorkspaceClockAngles,
  sampleWorkspaceFanAngleRad,
  sampleWorkspaceSwingAngleRad,
  WORKSPACE_FAN_REV_PER_SEC,
} from "./workspace-ambient";
export {
  validateWorkspaceLayout,
  WORKSPACE_ALLOWED_ROLES,
  WORKSPACE_BASKET_POSITION,
  WORKSPACE_CHAIR_POS,
  WORKSPACE_CHAIR_RADIUS,
  WORKSPACE_DESK_SPEC,
  WORKSPACE_DEVICES,
  WORKSPACE_EXTENSION_STRIP,
  WORKSPACE_FAN_POSITION,
  WORKSPACE_FAN_RADIUS,
  WORKSPACE_FORBIDDEN_LAUNDRY_TERMS,
  WORKSPACE_STAIR_SPEC,
  WORKSPACE_SWING_SPEC,
} from "./workspace-layout";
export {
  validateWorkspaceDisplays,
  WORKSPACE_DISPLAYS,
} from "./workspace-screens";
export type {
  WorkspaceDisplayDescriptor,
  WorkspaceDisplayId,
} from "./workspace-screens";
export { createAssetCacheController } from "./cache-policy";
export type { AssetCacheController } from "./cache-policy";
export {
  PILOT_OBJECT_DESCRIPTORS,
  PILOT_OBJECT_IDS,
  RENDERER_MODEL_CATALOG,
} from "./manifest";
export {
  computeFloorNormalization,
  rotatePointEulerXYZ,
  transformAabbBounds,
} from "./normalize";
export { computePlacedWorldBounds, validatePlacementInRoom } from "./placement";
export {
  computePartBounds,
  computeProceduralModelBounds,
  estimateProceduralModelTriangles,
  getProceduralModelMetrics,
  PILOT_PROCEDURAL_SPECS,
} from "./procedural-layout";
export type {
  ProceduralBoxPart,
  ProceduralCylinderPart,
  ProceduralMaterialRole,
  ProceduralModelMetrics,
  ProceduralModelSpec,
  ProceduralPart,
} from "./procedural-layout";
export { resolveObjectAsset } from "./resolve-asset";
export type {
  AssetCacheSnapshot,
  AssetCacheStatus,
  AssetFacingAxis,
  AssetMountKind,
  AssetNormalizationSpec,
  AssetTransformInput,
  LocalModelCatalogEntry,
  NormalizedAssetDescriptor,
  PilotFallbackKey,
  PlacementValidationIssue,
  PlacementValidationResult,
  ResolvedObjectAsset,
} from "./types";
