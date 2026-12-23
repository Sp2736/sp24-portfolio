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
  isGymAmbientActive,
  sampleBenchPressOffset,
  sampleCablePullOffset,
  sampleCurlAngle,
  sampleLegLeverAngle,
  sampleTurfStretchAngle,
} from "./gym-ambient";
export {
  GYM_EQUIPMENT_ANCHORS,
  GYM_LIGHT_POSITIONS_X,
  validateGymLayout,
} from "./gym-layout";
export { GYM_ACTORS, validateGymPeople } from "./gym-people";
export type { GymActorId, GymActorSpec } from "./gym-people";
export {
  GYM_DUMBBELLS,
  GYM_HELD_BY_GP1,
  GYM_HELD_BY_GP2,
  GYM_RACKED_DUMBBELLS,
  validateGymWeights,
} from "./gym-weights";
export type { GymDumbbellOwner, GymDumbbellSpec } from "./gym-weights";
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
  isLibraryAmbientActive,
  LIBRARY_FAN_REV_PER_SEC,
  LIBRARY_PICK_CYCLE_SEC,
  sampleBookPickState,
  sampleLibraryFanAngleRad,
} from "./library-ambient";
export type { BookPickPhase, BookPickSample } from "./library-ambient";
export {
  generateLibraryStaticBooks,
  LIB_PICK_BOOK_A,
  LIB_READER_OPEN_BOOK,
  LIBRARY_STATIC_BOOKS_A,
  LIBRARY_STATIC_BOOKS_B,
  LIBRARY_STATIC_BOOKS_C,
  LIBRARY_TOTAL_STATIC_BOOKS,
} from "./library-books";
export type { LibraryBookInstance, ReservedBookSpec } from "./library-books";
export {
  LIBRARY_AISLE_AB_WIDTH_Z,
  LIBRARY_AISLE_BC_WIDTH_Z,
  LIBRARY_FAN_POSITIONS,
  LIBRARY_RACKS,
  LIBRARY_ROUND_TABLE,
  LIBRARY_STANDING_ANCHORS,
  LIBRARY_STUDY_SEATS,
  LIBRARY_TUBE_X_POSITIONS,
  validateLibraryLayout,
} from "./library-layout";
export type {
  LibraryRackId,
  LibraryRackSpec,
  LibraryStandingAnchor,
  LibraryStudySeat,
  StandingReaderId,
  StudySeatId,
} from "./library-layout";
export {
  LIBRARY_SEATED_STUDENTS,
  LIBRARY_STANDING_READERS,
  validateLibraryPeople,
} from "./library-people";
export type {
  LibraryLaptopScreenVariant,
  LibrarySeatedStudent,
  LibraryStandingReader,
} from "./library-people";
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
