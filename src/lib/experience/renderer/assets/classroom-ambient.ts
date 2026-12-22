export const CLASSROOM_FAN_REV_PER_SEC = 0.55;

export function sampleFanAngleRad(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.35; // calm static aesthetic blade orientation
  }
  return (elapsedSec * CLASSROOM_FAN_REV_PER_SEC * Math.PI * 2) % (Math.PI * 2);
}

/**
 * Restrained lecturer arm gesture cycle (~1.4s gesture, ~5.6s calm rest).
 */
export function sampleLecturerArmAngle(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.25;
  }
  const cycle = elapsedSec % 7.0;
  if (cycle > 1.4) return 0.15;
  const u = cycle / 1.4;
  return 0.15 + Math.sin(u * Math.PI) * 0.65;
}

/**
 * Calm hand-raise envelope (raise 0.7s, hold 2.5s, lower 0.7s, long rest).
 */
export function sampleRaisedHandAngle(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 2.4; // settled raised silhouette
  }
  const cycle = elapsedSec % 11.0;
  if (cycle < 0.7) {
    return 0.3 + (cycle / 0.7) * 2.1;
  }
  if (cycle < 3.2) {
    return 2.4;
  }
  if (cycle < 3.9) {
    return 2.4 - ((cycle - 3.2) / 0.7) * 2.1;
  }
  return 0.3;
}

export function isClassroomAmbientActive(input: Readonly<{
  profile: string;
  documentVisible: boolean;
  reducedMotion: boolean;
}>): boolean {
  return (
    input.profile === "classroom" &&
    input.documentVisible &&
    !input.reducedMotion
  );
}
