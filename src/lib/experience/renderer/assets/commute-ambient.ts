export type AmbientCueKind = "zzz" | "haha" | "note";

export type AmbientCueSample = Readonly<{
  visible: boolean;
  opacity: number;
  offsetY: number;
  offsetX: number;
  scale: number;
}>;

export const COMMUTE_ROW_STAGGER_MS = Object.freeze([0, 10, 20, 30] as const);

export const COMMUTE_PARALLAX_SPEEDS = Object.freeze({
  nearRoadMps: 0.5,
  midTreesMps: 0.18,
  farHillsMps: 0.03,
});

export const COMMUTE_CUE_CYCLES: Readonly<
  Record<AmbientCueKind, Readonly<{ cycleSec: number; activeSec: number; riseM: number }>>
> = Object.freeze({
  zzz: Object.freeze({ cycleSec: 5.6, activeSec: 1.9, riseM: 0.18 }),
  haha: Object.freeze({ cycleSec: 5.0, activeSec: 1.2, riseM: 0.1 }),
  note: Object.freeze({ cycleSec: 6.2, activeSec: 1.7, riseM: 0.16 }),
});

/**
 * Pure analytical ambient cue evaluator (zero Math.random, zero timers, zero drift).
 */
export function sampleAmbientCue(
  elapsedSec: number,
  kind: AmbientCueKind,
  phaseOffsetSec: number,
  reducedMotion = false,
): AmbientCueSample {
  if (reducedMotion) {
    return Object.freeze({
      visible: false,
      opacity: 0,
      offsetY: 0,
      offsetX: 0,
      scale: 0.9,
    });
  }
  const safeElapsed = Number.isFinite(elapsedSec) && elapsedSec >= 0 ? elapsedSec : 0;
  const spec = COMMUTE_CUE_CYCLES[kind];
  const tCycle = (safeElapsed + phaseOffsetSec) % spec.cycleSec;

  if (tCycle >= spec.activeSec) {
    return Object.freeze({
      visible: false,
      opacity: 0,
      offsetY: 0,
      offsetX: 0,
      scale: 0.85,
    });
  }

  const u = tCycle / spec.activeSec; // [0, 1)
  // Smooth fade-in [0, 0.25], hold [0.25, 0.72], fade-out [0.72, 1.0]
  const opacity =
    u < 0.25 ? u / 0.25 : u > 0.72 ? (1 - u) / 0.28 : 1;
  const sway =
    kind === "note" ? Math.sin(u * Math.PI * 2) * 0.03 : 0;

  return Object.freeze({
    visible: opacity > 0.02,
    opacity: Math.max(0, Math.min(1, opacity)),
    offsetY: u * spec.riseM,
    offsetX: sway,
    scale: 0.88 + Math.sin(u * Math.PI) * 0.16,
  });
}

/**
 * Bounded periodic parallax offset in [0, span) so scenery wraps invisibly
 * without floating-point accumulation drift.
 */
export function sampleParallaxOffset(
  elapsedSec: number,
  speedMps: number,
  span: number,
): number {
  if (!Number.isFinite(elapsedSec) || !Number.isFinite(speedMps) || !Number.isFinite(span) || span <= 0) {
    return 0;
  }
  const raw = (Math.max(0, elapsedSec) * speedMps) % span;
  return raw < 0 ? raw + span : raw;
}

export function isCommuteAmbientActive(input: Readonly<{
  profile: string;
  documentVisible: boolean;
  reducedMotion: boolean;
}>): boolean {
  return (
    input.profile === "commute" &&
    input.documentVisible &&
    !input.reducedMotion
  );
}
