export const LAB_FAN_REV_PER_SEC = 0.5;

export function sampleLabFanAngleRad(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.42;
  }
  return (elapsedSec * LAB_FAN_REV_PER_SEC * Math.PI * 2) % (Math.PI * 2);
}

/**
 * Restrained typing burst envelope (tiny wrist pitch over keyboard, long calm rests).
 */
export function sampleTypingWristOffset(
  elapsedSec: number,
  phaseOffsetSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0;
  }
  const cycle = (elapsedSec + phaseOffsetSec) % 5.8;
  if (cycle > 1.8) return 0;
  return Math.sin(cycle * Math.PI * 6) * 0.012;
}

/**
 * Calm mentor explanatory arm gesture (~1.5s gesture, ~6.5s rest).
 */
export function sampleMentorArmAngle(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.22;
  }
  const cycle = elapsedSec % 8.0;
  if (cycle > 1.5) return 0.14;
  return 0.14 + Math.sin((cycle / 1.5) * Math.PI) * 0.58;
}

export function isLaboratoryAmbientActive(input: Readonly<{
  profile: string;
  documentVisible: boolean;
  reducedMotion: boolean;
}>): boolean {
  return (
    input.profile === "laboratory" &&
    input.documentVisible &&
    !input.reducedMotion
  );
}
