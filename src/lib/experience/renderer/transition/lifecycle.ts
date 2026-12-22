import type { ChapterId } from "../../../../domain";
import type { BoundingBox3, RoomWindowSpec } from "../room/types";
import { DEFAULT_TRANSITION_POLICY, validateTransitionPolicy } from "./config";
import { sampleTransition } from "./evaluate";
import {
  createInitialTransitionState,
  reconcileTransition,
  settleTransition,
} from "./plan";
import type {
  SampledTransition,
  SceneObjectTarget,
  TransitionIntent,
  TransitionPolicy,
  TransitionState,
} from "./types";

export type TransitionLifecycleOptions = Readonly<{
  policy?: TransitionPolicy;
  interiorEnvelope?: BoundingBox3;
  windowSpec?: RoomWindowSpec;
  rearWallInteriorZ?: number;
}>;

export type TransitionLifecycle = Readonly<{
  applyIntent: (intent: TransitionIntent, nowMs: number) => TransitionState;
  sample: (nowMs: number) => SampledTransition;
  setReducedMotion: (reducedMotion: boolean, nowMs: number) => TransitionState;
  setHidden: (hidden: boolean, nowMs: number) => TransitionState;
  settleNow: (nowMs: number) => TransitionState;
  getState: () => TransitionState;
  getPolicy: () => TransitionPolicy;
  isActive: () => boolean;
  isHidden: () => boolean;
}>;

/**
 * Pure renderer-local lifecycle coordinator. Holds zero React, DOM, WebGL,
 * timer, or global clock references.
 */
export function createTransitionLifecycle(
  initialTargets: readonly SceneObjectTarget[],
  initialChapterId: ChapterId,
  initialRevision: number,
  nowMs: number,
  options: TransitionLifecycleOptions = {},
): TransitionLifecycle {
  let policy: TransitionPolicy =
    options.policy ?? DEFAULT_TRANSITION_POLICY;
  validateTransitionPolicy(policy);

  let state: TransitionState = createInitialTransitionState(
    initialTargets,
    initialChapterId,
    initialRevision,
    nowMs,
  );
  let hidden = false;

  function applyIntent(
    intent: TransitionIntent,
    intentNowMs: number,
  ): TransitionState {
    if (hidden || policy.reducedMotion) {
      if (!Number.isFinite(intentNowMs)) return state;
      if (intent.chapterRevision < state.desiredRevision) return state;
      if (
        intent.chapterRevision === state.desiredRevision &&
        intent.chapterId === state.desiredChapterId
      ) {
        return state;
      }
      const safeNow = Math.max(intentNowMs, state.lastSampledMs);
      state = createInitialTransitionState(
        intent.targets,
        intent.chapterId,
        intent.chapterRevision,
        safeNow,
      );
      return state;
    }

    state = reconcileTransition(state, intent, intentNowMs, {
      policy,
      interiorEnvelope: options.interiorEnvelope,
      windowSpec: options.windowSpec,
      rearWallInteriorZ: options.rearWallInteriorZ,
    });
    return state;
  }

  function sample(sampleNowMs: number): SampledTransition {
    if (hidden) {
      if (state.active) {
        state = settleTransition(state, sampleNowMs);
      }
      return sampleTransition(state, sampleNowMs, policy);
    }
    const result = sampleTransition(state, sampleNowMs, policy);
    state = result.state;
    return result;
  }

  function setReducedMotion(
    reducedMotion: boolean,
    eventNowMs: number,
  ): TransitionState {
    if (policy.reducedMotion === reducedMotion) {
      return state;
    }
    policy = Object.freeze({ ...policy, reducedMotion });
    if (reducedMotion && state.active) {
      state = settleTransition(state, eventNowMs);
    }
    // Re-enabling motion must never replay a previously settled chapter.
    return state;
  }

  function setHidden(isHidden: boolean, eventNowMs: number): TransitionState {
    if (hidden === isHidden) {
      return state;
    }
    hidden = isHidden;
    if (state.active) {
      state = settleTransition(state, eventNowMs);
    }
    return state;
  }

  function settleNow(settleNowMs: number): TransitionState {
    state = settleTransition(state, settleNowMs);
    return state;
  }

  return Object.freeze({
    applyIntent,
    sample,
    setReducedMotion,
    setHidden,
    settleNow,
    getState: () => state,
    getPolicy: () => policy,
    isActive: () => state.active && !hidden,
    isHidden: () => hidden,
  });
}
