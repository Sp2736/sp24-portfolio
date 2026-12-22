import {
  DEFAULT_TRANSITION_POLICY,
  easeInCubic,
  easeOutCubic,
  smoothstep,
} from "./config";
import { interpolatePose, makeScaledPose } from "./pose";
import type {
  MotionTrack,
  ObjectKey,
  SampledObjectEntry,
  SampledTransition,
  TransitionPolicy,
  TransitionState,
} from "./types";

/**
 * Evaluates a single MotionTrack deterministically at absolute timestamp `nowMs`.
 * Never mutates the track and guarantees exact canonical endpoints at finish.
 */
export function evaluateTrack(
  track: MotionTrack,
  nowMs: number,
  policy: TransitionPolicy = DEFAULT_TRANSITION_POLICY,
): SampledObjectEntry {
  const safeNow = Number.isFinite(nowMs) ? nowMs : track.startMs;

  if (track.phase === "steady") {
    return Object.freeze({
      key: track.key,
      phase: "steady",
      pose: track.to,
      target: track.target,
      done: true,
      shouldRemove: false,
    });
  }

  if (track.durationMs <= 0) {
    const isExit = track.phase === "exiting";
    return Object.freeze({
      key: track.key,
      phase: isExit ? "exiting" : "steady",
      pose: track.to,
      target: track.target,
      done: true,
      shouldRemove: isExit,
    });
  }

  const elapsed = safeNow - track.startMs;

  if (track.phase === "entering") {
    if (elapsed < 0) {
      return Object.freeze({
        key: track.key,
        phase: "entering",
        pose: track.from,
        target: track.target,
        done: false,
        shouldRemove: false,
      });
    }
    if (elapsed >= track.durationMs) {
      return Object.freeze({
        key: track.key,
        phase: "steady",
        pose: track.to,
        target: track.target,
        done: true,
        shouldRemove: false,
      });
    }
    const eased = easeOutCubic(elapsed / track.durationMs);
    return Object.freeze({
      key: track.key,
      phase: "entering",
      pose: interpolatePose(track.from, track.to, eased, true),
      target: track.target,
      done: false,
      shouldRemove: false,
    });
  }

  if (track.phase === "exiting") {
    if (elapsed <= 0) {
      return Object.freeze({
        key: track.key,
        phase: "exiting",
        pose: track.from,
        target: track.target,
        done: false,
        shouldRemove: false,
      });
    }
    if (elapsed >= track.durationMs) {
      return Object.freeze({
        key: track.key,
        phase: "exiting",
        pose: track.to,
        target: track.target,
        done: true,
        shouldRemove: true,
      });
    }
    const eased = easeInCubic(elapsed / track.durationMs);
    return Object.freeze({
      key: track.key,
      phase: "exiting",
      pose: interpolatePose(track.from, track.to, eased, true),
      target: track.target,
      done: false,
      shouldRemove: false,
    });
  }

  // phase === "moving"
  if (elapsed <= 0) {
    return Object.freeze({
      key: track.key,
      phase: "moving",
      pose: track.from,
      target: track.target,
      done: false,
      shouldRemove: false,
    });
  }
  if (elapsed >= track.durationMs) {
    return Object.freeze({
      key: track.key,
      phase: "steady",
      pose: track.to,
      target: track.target,
      done: true,
      shouldRemove: false,
    });
  }

  const rawProgress = elapsed / track.durationMs;

  if (track.strategy === "two-phase-reposition") {
    const split =
      track.splitRatio > 0 && track.splitRatio < 1 ? track.splitRatio : 0.41;

    if (rawProgress < split) {
      const localT = easeInCubic(rawProgress / split);
      const retractedFrom = makeScaledPose(
        track.from,
        policy.minScaleFactor,
        true,
      );
      return Object.freeze({
        key: track.key,
        phase: "moving",
        pose: interpolatePose(track.from, retractedFrom, localT, true),
        target: track.target,
        done: false,
        shouldRemove: false,
      });
    }

    if (rawProgress === split) {
      return Object.freeze({
        key: track.key,
        phase: "moving",
        pose: makeScaledPose(track.to, policy.minScaleFactor, false),
        target: track.target,
        done: false,
        shouldRemove: false,
      });
    }

    const localT = easeOutCubic((rawProgress - split) / (1 - split));
    const retractedTo = makeScaledPose(track.to, policy.minScaleFactor, true);
    return Object.freeze({
      key: track.key,
      phase: "moving",
      pose: interpolatePose(retractedTo, track.to, localT, true),
      target: track.target,
      done: false,
      shouldRemove: false,
    });
  }

  // Safe direct move
  const eased = smoothstep(rawProgress);
  return Object.freeze({
    key: track.key,
    phase: "moving",
    pose: interpolatePose(track.from, track.to, eased, true),
    target: track.target,
    done: false,
    shouldRemove: false,
  });
}

/**
 * Pure, monotonic, idempotent sampling of the entire TransitionState.
 * Drops completed exits and promotes finished tracks to `steady` cleanly.
 */
export function sampleTransition(
  state: TransitionState,
  nowMs: number,
  policy: TransitionPolicy = DEFAULT_TRANSITION_POLICY,
): SampledTransition {
  const sampleNow = Number.isFinite(nowMs)
    ? Math.max(nowMs, state.lastSampledMs)
    : state.lastSampledMs;

  const sampledEntries: SampledObjectEntry[] = [];
  const nextTracks: MotionTrack[] = [];
  const completedExitKeys: ObjectKey[] = [];
  let anyActive = false;
  let stateChanged = sampleNow !== state.lastSampledMs;

  for (const track of state.entries) {
    const sample = evaluateTrack(track, sampleNow, policy);
    sampledEntries.push(sample);

    if (sample.shouldRemove) {
      completedExitKeys.push(track.key);
      stateChanged = true;
      continue;
    }

    if (sample.done) {
      if (track.phase !== "steady") {
        stateChanged = true;
        nextTracks.push(
          Object.freeze({
            key: track.key,
            phase: "steady",
            strategy: "direct",
            target: track.target,
            from: track.to,
            to: track.to,
            startMs: sampleNow,
            durationMs: 0,
            splitRatio: 0,
            revision: track.revision,
          }),
        );
      } else {
        nextTracks.push(track);
      }
    } else {
      anyActive = true;
      nextTracks.push(track);
    }
  }

  if (anyActive !== state.active) {
    stateChanged = true;
  }

  const nextState: TransitionState = stateChanged
    ? Object.freeze({
        desiredChapterId: state.desiredChapterId,
        desiredRevision: state.desiredRevision,
        entries: Object.freeze(nextTracks),
        active: anyActive,
        lastSampledMs: sampleNow,
      })
    : state;

  return Object.freeze({
    state: nextState,
    entries: Object.freeze(sampledEntries),
    active: anyActive,
    completedExitKeys: Object.freeze(completedExitKeys),
  });
}
