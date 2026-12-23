export function sampleBenchPressOffset(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.04;
  }
  const cycle = elapsedSec % 2.6;
  return 0.02 + Math.sin((cycle / 2.6) * Math.PI) * 0.24;
}

export function sampleCurlAngle(
  elapsedSec: number,
  phaseOffsetSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.28;
  }
  const cycle = (elapsedSec + phaseOffsetSec) % 2.8;
  return 0.15 + Math.sin((cycle / 2.8) * Math.PI) * 1.35;
}

export function sampleCablePullOffset(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0;
  }
  const cycle = elapsedSec % 2.8;
  return Math.sin((cycle / 2.8) * Math.PI) * 0.34;
}

export function sampleLegLeverAngle(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.08;
  }
  const cycle = elapsedSec % 3.0;
  return 0.06 + Math.sin((cycle / 3.0) * Math.PI) * 0.56;
}

export function sampleTurfStretchAngle(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.06;
  }
  return Math.sin((elapsedSec * Math.PI * 2) / 3.8) * 0.24;
}

export function isGymAmbientActive(input: Readonly<{
  profile: string;
  documentVisible: boolean;
  reducedMotion: boolean;
}>): boolean {
  return (
    input.profile === "gym" &&
    input.documentVisible &&
    !input.reducedMotion
  );
}
