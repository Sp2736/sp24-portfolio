export const WORKSPACE_FAN_REV_PER_SEC = 0.35;

/**
 * Quiet late-night ceiling fan rotation. Static calm orientation on reduced motion.
 */
export function sampleWorkspaceFanAngleRad(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.45;
  }
  return (elapsedSec * WORKSPACE_FAN_REV_PER_SEC * Math.PI * 2) % (Math.PI * 2);
}

/**
 * Subtle ±1.2 deg empty swing sway around overhead beam pivot (~6.5s period).
 * Returns strictly 0 under reduced motion so the swing remains calm and still.
 */
export function sampleWorkspaceSwingAngleRad(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0;
  }
  const maxRad = (1.2 * Math.PI) / 180;
  return Math.sin((elapsedSec * Math.PI * 2) / 6.5) * maxRad;
}

/**
 * Derives analogue desk clock hands from canonical chapter minute (e.g. 1380 = 23:00).
 * Purely deterministic — zero extra wall-clock timers.
 */
export function sampleWorkspaceClockAngles(minuteOfDay: number): Readonly<{
  hourRad: number;
  minuteRad: number;
}> {
  const m = Number.isFinite(minuteOfDay) ? ((minuteOfDay % 1440) + 1440) % 1440 : 1380;
  const hours = m / 60;
  const mins = m % 60;
  return Object.freeze({
    hourRad: -((hours % 12) / 12) * Math.PI * 2,
    minuteRad: -(mins / 60) * Math.PI * 2,
  });
}

export function isWorkspaceAmbientActive(input: Readonly<{
  profile: string;
  documentVisible: boolean;
  reducedMotion: boolean;
}>): boolean {
  return (
    input.profile === "workspace" &&
    input.documentVisible &&
    !input.reducedMotion
  );
}
