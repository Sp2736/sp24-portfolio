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
