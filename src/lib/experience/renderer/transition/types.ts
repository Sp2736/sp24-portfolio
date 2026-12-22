import type {
  ChapterId,
  ObjectPlacement,
  Vec3,
} from "../../../../domain";
import type { AssetMountKind, ResolvedObjectAsset } from "../assets/types";

export type ObjectKey = string;

export type MotionPhase = "entering" | "steady" | "moving" | "exiting";

export type MotionStrategy = "direct" | "two-phase-reposition";

export type Pose = Readonly<{
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  visible: boolean;
}>;

export type TransitionPolicy = Readonly<{
  exitDurationMs: number;
  enterDurationMs: number;
  moveDurationMs: number;
  staggerMs: number;
  minScaleFactor: number;
  reducedMotion: boolean;
  positionTolerance: number;
  rotationTolerance: number;
  scaleTolerance: number;
}>;

export type RenderableObjectAsset = Exclude<
  ResolvedObjectAsset,
  { kind: "unavailable" }
>;

export type TargetDiagnosticCode =
  | "DUPLICATE_OBJECT_ID"
  | "UNAVAILABLE_ASSET"
  | "INVALID_TRANSFORM"
  | "PLACEMENT_INVALID";

export type TargetDiagnostic = Readonly<{
  chapterId: ChapterId;
  objectId: string;
  code: TargetDiagnosticCode;
  message: string;
}>;

export type SceneObjectTarget = Readonly<{
  key: ObjectKey;
  placement: ObjectPlacement;
  asset: RenderableObjectAsset;
  canonicalPose: Pose;
  mount: AssetMountKind;
}>;

export type ResolvedChapterTargets = Readonly<{
  chapterId: ChapterId;
  targets: readonly SceneObjectTarget[];
  diagnostics: readonly TargetDiagnostic[];
}>;

export type TransitionIntent = Readonly<{
  chapterId: ChapterId;
  chapterRevision: number;
  targets: readonly SceneObjectTarget[];
  direction?: "forward" | "backward" | "none";
}>;

export type MotionTrack = Readonly<{
  key: ObjectKey;
  phase: MotionPhase;
  strategy: MotionStrategy;
  target: SceneObjectTarget;
  from: Pose;
  to: Pose;
  startMs: number;
  durationMs: number;
  splitRatio: number;
  revision: number;
}>;

export type SampledObjectEntry = Readonly<{
  key: ObjectKey;
  phase: MotionPhase;
  pose: Pose;
  target: SceneObjectTarget;
  done: boolean;
  shouldRemove: boolean;
}>;

export type TransitionState = Readonly<{
  desiredChapterId: ChapterId;
  desiredRevision: number;
  entries: readonly MotionTrack[];
  active: boolean;
  lastSampledMs: number;
}>;

export type SampledTransition = Readonly<{
  state: TransitionState;
  entries: readonly SampledObjectEntry[];
  active: boolean;
  completedExitKeys: readonly ObjectKey[];
}>;
