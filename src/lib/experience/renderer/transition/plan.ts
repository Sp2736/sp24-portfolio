import type { ChapterId } from "../../../../domain";
import type { BoundingBox3, RoomWindowSpec } from "../room/types";
import { DEFAULT_TRANSITION_POLICY, validateTransitionPolicy } from "./config";
import { evaluateTrack } from "./evaluate";
import { isDescriptorCompatible } from "./identity";
import {
  anchorsEqual,
  isSafeDirectMove,
  makeScaledPose,
  posesEqual,
} from "./pose";
import type {
  MotionTrack,
  SampledObjectEntry,
  SceneObjectTarget,
  TransitionIntent,
  TransitionPolicy,
  TransitionState,
} from "./types";

export type ReconcileOptions = Readonly<{
  policy?: TransitionPolicy;
  interiorEnvelope?: BoundingBox3;
  windowSpec?: RoomWindowSpec;
  rearWallInteriorZ?: number;
}>;

function makeSteadyTrack(
  target: SceneObjectTarget,
  revision: number,
  nowMs: number,
): MotionTrack {
  return Object.freeze({
    key: target.key,
    phase: "steady",
    strategy: "direct",
    target,
    from: target.canonicalPose,
    to: target.canonicalPose,
    startMs: nowMs,
    durationMs: 0,
    splitRatio: 0,
    revision,
  });
}

/**
 * Initial mount / retry state: starts directly in latest target poses with no
 * startup animation cascade.
 */
export function createInitialTransitionState(
  targets: readonly SceneObjectTarget[],
  chapterId: ChapterId,
  revision: number,
  nowMs: number,
): TransitionState {
  const safeNow = Number.isFinite(nowMs) ? nowMs : 0;
  const entries = targets.map((target) =>
    makeSteadyTrack(target, revision, safeNow),
  );
  return Object.freeze({
    desiredChapterId: chapterId,
    desiredRevision: revision,
    entries: Object.freeze(entries),
    active: false,
    lastSampledMs: safeNow,
  });
}

/**
 * Immediately settles all non-exiting entries to their canonical target poses
 * and drops all exiting entries. Used by reduced motion, hidden-tab handling,
 * and explicit settlement.
 */
export function settleTransition(
  state: TransitionState,
  nowMs: number,
): TransitionState {
  const safeNow = Number.isFinite(nowMs)
    ? Math.max(nowMs, state.lastSampledMs)
    : state.lastSampledMs;

  const entries: MotionTrack[] = [];
  for (const track of state.entries) {
    if (track.phase === "exiting") continue;
    entries.push(makeSteadyTrack(track.target, state.desiredRevision, safeNow));
  }

  return Object.freeze({
    desiredChapterId: state.desiredChapterId,
    desiredRevision: state.desiredRevision,
    entries: Object.freeze(entries),
    active: false,
    lastSampledMs: safeNow,
  });
}

function buildSettledStateForIntent(
  intent: TransitionIntent,
  nowMs: number,
): TransitionState {
  return createInitialTransitionState(
    intent.targets,
    intent.chapterId,
    intent.chapterRevision,
    nowMs,
  );
}

/**
 * Latest-intent reconciliation:
 * 1. Ignores stale revisions and duplicate chapter/revision intents.
 * 2. Samples all previous tracks at monotonic `nowMs`.
 * 3. Drops expired exits and never-visible obsolete delayed entries.
 * 4. Partitions retained/shared/moving/entering/exiting from sampled pose.
 * 5. Guarantees one active plan generation; superseded plans never run.
 */
export function reconcileTransition(
  previous: TransitionState,
  intent: TransitionIntent,
  nowMs: number,
  options: ReconcileOptions = {},
): TransitionState {
  const policy = options.policy ?? DEFAULT_TRANSITION_POLICY;
  validateTransitionPolicy(policy);

  if (!Number.isFinite(nowMs)) {
    return previous;
  }

  // Strict monotonic revision guard
  if (intent.chapterRevision < previous.desiredRevision) {
    return previous;
  }
  if (
    intent.chapterRevision === previous.desiredRevision &&
    intent.chapterId === previous.desiredChapterId
  ) {
    return previous;
  }

  const sampleNow = Math.max(nowMs, previous.lastSampledMs);

  // Reduced motion always settles directly to latest desired targets.
  if (policy.reducedMotion) {
    return buildSettledStateForIntent(intent, sampleNow);
  }

  // Sample all existing tracks at the exact interruption timestamp.
  const sampledByKey = new Map<string, SampledObjectEntry>();
  for (const track of previous.entries) {
    const sample = evaluateTrack(track, sampleNow, policy);
    if (sample.shouldRemove) {
      continue;
    }
    // Drop delayed entries that have never become visible yet.
    if (track.phase === "entering" && !sample.pose.visible) {
      continue;
    }
    sampledByKey.set(sample.key, sample);
  }

  const desiredByKey = new Map<string, SceneObjectTarget>();
  for (const target of intent.targets) {
    desiredByKey.set(target.key, target);
  }

  const exitingTracks: MotionTrack[] = [];
  const retainedTracks: MotionTrack[] = [];
  const enteringTargets: SceneObjectTarget[] = [];

  // Process currently visible entries.
  for (const [key, sample] of sampledByKey) {
    const desired = desiredByKey.get(key);
    if (!desired) {
      if (policy.exitDurationMs <= 0) {
        continue;
      }
      exitingTracks.push(
        Object.freeze({
          key,
          phase: "exiting",
          strategy: "direct",
          target: sample.target,
          from: sample.pose,
          to: makeScaledPose(sample.pose, policy.minScaleFactor, false),
          startMs: sampleNow,
          durationMs: policy.exitDurationMs,
          splitRatio: 0,
          revision: intent.chapterRevision,
        }),
      );
      continue;
    }

    const compatible = isDescriptorCompatible(sample.target, desired);
    if (
      compatible &&
      sample.phase === "steady" &&
      posesEqual(sample.pose, desired.canonicalPose, policy)
    ) {
      retainedTracks.push(
        makeSteadyTrack(desired, intent.chapterRevision, sampleNow),
      );
      continue;
    }

    // Reversal or interrupted reveal at the same anchor: grow smoothly from current pose.
    if (compatible && anchorsEqual(sample.pose, desired.canonicalPose, policy)) {
      if (posesEqual(sample.pose, desired.canonicalPose, policy)) {
        retainedTracks.push(
          makeSteadyTrack(desired, intent.chapterRevision, sampleNow),
        );
      } else if (policy.enterDurationMs <= 0) {
        retainedTracks.push(
          makeSteadyTrack(desired, intent.chapterRevision, sampleNow),
        );
      } else {
        retainedTracks.push(
          Object.freeze({
            key,
            phase: "entering",
            strategy: "direct",
            target: desired,
            from: sample.pose,
            to: desired.canonicalPose,
            startMs: sampleNow,
            durationMs: policy.enterDurationMs,
            splitRatio: 0,
            revision: intent.chapterRevision,
          }),
        );
      }
      continue;
    }

    // Shared object moving to a different anchor (or incompatible descriptor replacement).
    const safeDirect =
      compatible &&
      (options.interiorEnvelope
        ? isSafeDirectMove(
            desired,
            sample.pose,
            desired.canonicalPose,
            options.interiorEnvelope,
            policy,
            {
              windowSpec: options.windowSpec,
              rearWallInteriorZ: options.rearWallInteriorZ,
            },
          )
        : true);

    if (safeDirect) {
      if (policy.moveDurationMs <= 0) {
        retainedTracks.push(
          makeSteadyTrack(desired, intent.chapterRevision, sampleNow),
        );
      } else {
        retainedTracks.push(
          Object.freeze({
            key,
            phase: "moving",
            strategy: "direct",
            target: desired,
            from: sample.pose,
            to: desired.canonicalPose,
            startMs: sampleNow,
            durationMs: policy.moveDurationMs,
            splitRatio: 0,
            revision: intent.chapterRevision,
          }),
        );
      }
    } else {
      const totalDuration = policy.exitDurationMs + policy.enterDurationMs;
      if (totalDuration <= 0) {
        retainedTracks.push(
          makeSteadyTrack(desired, intent.chapterRevision, sampleNow),
        );
      } else {
        const splitRatio = policy.exitDurationMs / totalDuration;
        retainedTracks.push(
          Object.freeze({
            key,
            phase: "moving",
            strategy: "two-phase-reposition",
            target: desired,
            from: sample.pose,
            to: desired.canonicalPose,
            startMs: sampleNow,
            durationMs: totalDuration,
            splitRatio,
            revision: intent.chapterRevision,
          }),
        );
      }
    }
  }

  // Process newly entering targets.
  for (const target of intent.targets) {
    if (!sampledByKey.has(target.key)) {
      enteringTargets.push(target);
    }
  }

  const hasExits = exitingTracks.length > 0;
  const enterDelayBase = hasExits ? policy.exitDurationMs : 0;
  const staggerPerItem =
    enteringTargets.length > 1 && policy.staggerMs > 0
      ? Math.min(policy.staggerMs, 40) / (enteringTargets.length - 1)
      : 0;

  const enteringTracks: MotionTrack[] = enteringTargets.map((target, idx) => {
    if (policy.enterDurationMs <= 0) {
      return makeSteadyTrack(target, intent.chapterRevision, sampleNow);
    }
    const startMs = sampleNow + enterDelayBase + idx * staggerPerItem;
    return Object.freeze({
      key: target.key,
      phase: "entering",
      strategy: "direct",
      target,
      from: makeScaledPose(target.canonicalPose, policy.minScaleFactor, false),
      to: target.canonicalPose,
      startMs,
      durationMs: policy.enterDurationMs,
      splitRatio: 0,
      revision: intent.chapterRevision,
    });
  });

  const allEntries = Object.freeze([
    ...exitingTracks,
    ...retainedTracks,
    ...enteringTracks,
  ]);
  const anyActive = allEntries.some((track) => track.phase !== "steady");

  return Object.freeze({
    desiredChapterId: intent.chapterId,
    desiredRevision: intent.chapterRevision,
    entries: allEntries,
    active: anyActive,
    lastSampledMs: sampleNow,
  });
}
