import type { TransitionPolicy } from "./types";

export const DEFAULT_TRANSITION_POLICY: TransitionPolicy = Object.freeze({
  exitDurationMs: 180,
  enterDurationMs: 260,
  moveDurationMs: 320,
  staggerMs: 0,
  minScaleFactor: 0.04,
  reducedMotion: false,
  positionTolerance: 1e-4,
  rotationTolerance: 1e-4,
  scaleTolerance: 1e-4,
});

export function clampUnit(t: number): number {
  if (!Number.isFinite(t) || t <= 0) return 0;
  if (t >= 1) return 1;
  return t;
}

/** Monotonic ease-in curve for grounded exit retraction. Exact 0 and 1 endpoints. */
export function easeInCubic(t: number): number {
  const u = clampUnit(t);
  return u * u * u;
}

/** Monotonic ease-out curve for grounded entry reveal. Exact 0 and 1 endpoints. */
export function easeOutCubic(t: number): number {
  const u = clampUnit(t);
  const inv = 1 - u;
  return 1 - inv * inv * inv;
}

/** Monotonic smoothstep curve for shared safe moves. Exact 0 and 1 endpoints. */
export function smoothstep(t: number): number {
  const u = clampUnit(t);
  return u * u * (3 - 2 * u);
}

export function validateTransitionPolicy(policy: TransitionPolicy): void {
  const nonNegativeDurations: readonly [string, number][] = [
    ["exitDurationMs", policy.exitDurationMs],
    ["enterDurationMs", policy.enterDurationMs],
    ["moveDurationMs", policy.moveDurationMs],
    ["staggerMs", policy.staggerMs],
  ];
  for (const [label, value] of nonNegativeDurations) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${label} must be a non-negative finite number.`);
    }
  }
  if (
    !Number.isFinite(policy.minScaleFactor) ||
    policy.minScaleFactor <= 0 ||
    policy.minScaleFactor >= 1
  ) {
    throw new RangeError(
      "minScaleFactor must be strictly between 0 and 1.",
    );
  }
  const tolerances: readonly [string, number][] = [
    ["positionTolerance", policy.positionTolerance],
    ["rotationTolerance", policy.rotationTolerance],
    ["scaleTolerance", policy.scaleTolerance],
  ];
  for (const [label, value] of tolerances) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${label} must be a non-negative finite number.`);
    }
  }
}
