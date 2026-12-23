import { LIB_PICK_BOOK_A } from "./library-books";

export const LIBRARY_PICK_CYCLE_SEC = 14.0;
export const LIBRARY_FAN_REV_PER_SEC = 0.42;

export type BookPickPhase =
  | "shelf-idle"
  | "reaching"
  | "extraction"
  | "to-hold"
  | "inspection"
  | "align"
  | "insertion"
  | "return-hand";

export type BookPickSample = Readonly<{
  phase: BookPickPhase;
  /** World/room-local center position of the SINGLE dynamic book `lib-pick-a` */
  bookCenter: readonly [number, number, number];
  /** Tilt rotation around local X when inspected (strictly 0 inside shelf slot!) */
  bookRotX: number;
  /** P1 right arm forward reach angle (rad, 0 = neutral down, ~1.45 = reaching shelf) */
  armReachRad: number;
  /** Whether the reserved shelf slot is currently visibly open/vacant */
  slotVacant: boolean;
}>;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Deterministic single-owner 14-second book selection/inspection/return cycle
 * for `lib-pick-a` (room-library.md Section 9.2):
 * - Extracts straight along +Z before ANY rotation (never clips shelf/neighbors!)
 * - Returns to exact original shelf rest transform within floating-point tolerance
 * - Under reducedMotion: rests cleanly in slot (`pullZ = 0, slotVacant = false`)
 */
export function sampleBookPickState(
  elapsedSec: number,
  reducedMotion = false,
): BookPickSample {
  const rx = LIB_PICK_BOOK_A.restCenterX;
  const ry = LIB_PICK_BOOK_A.restBottomY + LIB_PICK_BOOK_A.height / 2; // 1.37
  const rz = LIB_PICK_BOOK_A.restCenterZ; // -2.185

  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return Object.freeze({
      phase: "shelf-idle",
      bookCenter: [rx, ry, rz] as const,
      bookRotX: 0,
      armReachRad: 0.12,
      slotVacant: false,
    });
  }

  const t = elapsedSec % LIBRARY_PICK_CYCLE_SEC;
  const pulledZ = rz + 0.28; // clears Stack A +Z face (-2.07) cleanly!
  const holdY = 1.22;
  const holdZ = rz + 0.36;

  if (t < 2.7) {
    return { phase: "shelf-idle", bookCenter: [rx, ry, rz], bookRotX: 0, armReachRad: 0.12, slotVacant: false };
  }
  if (t < 3.5) {
    const u = easeInOut((t - 2.7) / 0.8);
    return { phase: "reaching", bookCenter: [rx, ry, rz], bookRotX: 0, armReachRad: lerp(0.12, 1.45, u), slotVacant: false };
  }
  if (t < 4.5) {
    const u = easeInOut((t - 3.5) / 1.0);
    // Pure linear +Z extraction: ZERO rotation while inside shelf!
    return {
      phase: "extraction",
      bookCenter: [rx, ry, lerp(rz, pulledZ, u)],
      bookRotX: 0,
      armReachRad: lerp(1.45, 1.05, u),
      slotVacant: u > 0.25,
    };
  }
  if (t < 5.3) {
    const u = easeInOut((t - 4.5) / 0.8);
    return {
      phase: "to-hold",
      bookCenter: [rx, lerp(ry, holdY, u), lerp(pulledZ, holdZ, u)],
      bookRotX: lerp(0, 0.38, u),
      armReachRad: lerp(1.05, 0.88, u),
      slotVacant: true,
    };
  }
  if (t < 9.1) {
    const nod = Math.sin(((t - 5.3) / 3.8) * Math.PI) * 0.06;
    return {
      phase: "inspection",
      bookCenter: [rx, holdY + nod * 0.08, holdZ],
      bookRotX: 0.38 + nod,
      armReachRad: 0.88,
      slotVacant: true,
    };
  }
  if (t < 10.0) {
    const u = easeInOut((t - 9.1) / 0.9);
    return {
      phase: "align",
      bookCenter: [rx, lerp(holdY, ry, u), lerp(holdZ, pulledZ, u)],
      bookRotX: lerp(0.38, 0, u),
      armReachRad: lerp(0.88, 1.05, u),
      slotVacant: true,
    };
  }
  if (t < 11.1) {
    const u = easeInOut((t - 10.0) / 1.1);
    // Pure straight -Z insertion: ZERO rotation while sliding into shelf!
    return {
      phase: "insertion",
      bookCenter: [rx, ry, lerp(pulledZ, rz, u)],
      bookRotX: 0,
      armReachRad: lerp(1.05, 1.45, u),
      slotVacant: u < 0.75,
    };
  }
  if (t < 11.8) {
    const u = easeInOut((t - 11.1) / 0.7);
    return {
      phase: "return-hand",
      bookCenter: [rx, ry, rz],
      bookRotX: 0,
      armReachRad: lerp(1.45, 0.12, u),
      slotVacant: false,
    };
  }
  return { phase: "shelf-idle", bookCenter: [rx, ry, rz], bookRotX: 0, armReachRad: 0.12, slotVacant: false };
}

export function sampleLibraryFanAngleRad(
  elapsedSec: number,
  reducedMotion = false,
): number {
  if (reducedMotion || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return 0.4;
  }
  return (elapsedSec * LIBRARY_FAN_REV_PER_SEC * Math.PI * 2) % (Math.PI * 2);
}

export function isLibraryAmbientActive(input: Readonly<{
  profile: string;
  documentVisible: boolean;
  reducedMotion: boolean;
}>): boolean {
  return (
    input.profile === "library" &&
    input.documentVisible &&
    !input.reducedMotion
  );
}
