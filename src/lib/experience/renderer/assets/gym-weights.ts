export type GymDumbbellOwner = "rack" | "G-P1" | "G-P2";

export type GymDumbbellSpec = Readonly<{
  dumbbellId: string;
  tier: "lower" | "upper";
  pairIndex: number; // 0..5
  side: "l" | "r";
  /** Rack-local X, floor Y tray center, Z center */
  rackX: number;
  rackTrayY: number;
  rackZ: number;
  headRadius: number;
  length: number;
  owner: GymDumbbellOwner;
}>;

const PAIR_OFFSETS_X: readonly number[] = Object.freeze([
  -1.5, -0.9, -0.3, 0.3, 0.9, 1.5,
]);

/**
 * Exact 24 logical dumbbell inventory (12 pairs across 2 tiers):
 * - 20 dumbbells racked on two-tier steel rack (10 pairs)
 * - 4 dumbbells held by actors (`G-P1` holds upper pair 2, `G-P2` holds upper pair 5)
 * Zero duplicate IDs; vacant rack slots match held owners deterministically!
 * No kg/lb markings, load prescriptions, or brand labels.
 */
export const GYM_DUMBBELLS: readonly GymDumbbellSpec[] = Object.freeze(
  (["lower", "upper"] as const).flatMap((tier) =>
    PAIR_OFFSETS_X.flatMap((pairX, pairIndex) =>
      (["l", "r"] as const).map((side) => {
        const dumbbellId = `gym-db-${tier[0]}${pairIndex}-${side}`;
        const owner: GymDumbbellOwner =
          tier === "upper" && pairIndex === 1
            ? "G-P1"
            : tier === "upper" && pairIndex === 4
              ? "G-P2"
              : "rack";
        const sizeScale = tier === "lower" ? 1 + pairIndex * 0.08 : 0.78 + pairIndex * 0.06;
        return Object.freeze({
          dumbbellId,
          tier,
          pairIndex,
          side,
          rackX: pairX + (side === "l" ? -0.12 : 0.12),
          rackTrayY: tier === "lower" ? 0.39 : 0.76,
          rackZ: 0,
          headRadius: 0.068 * sizeScale,
          length: 0.25 + sizeScale * 0.05,
          owner,
        });
      }),
    ),
  ),
);

export const GYM_RACKED_DUMBBELLS = GYM_DUMBBELLS.filter(
  (d) => d.owner === "rack",
);
export const GYM_HELD_BY_GP1 = GYM_DUMBBELLS.filter(
  (d) => d.owner === "G-P1",
);
export const GYM_HELD_BY_GP2 = GYM_DUMBBELLS.filter(
  (d) => d.owner === "G-P2",
);

export function validateGymWeights(): Readonly<{
  valid: boolean;
  totalCount: number;
  rackedCount: number;
  heldCount: number;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const d of GYM_DUMBBELLS) {
    if (seen.has(d.dumbbellId)) {
      issues.push(`Duplicate dumbbellId: ${d.dumbbellId}`);
    }
    seen.add(d.dumbbellId);
  }
  if (GYM_DUMBBELLS.length !== 24) {
    issues.push(`Expected 24 logical dumbbells, got ${GYM_DUMBBELLS.length}.`);
  }
  if (GYM_RACKED_DUMBBELLS.length !== 20) {
    issues.push(`Expected 20 racked dumbbells, got ${GYM_RACKED_DUMBBELLS.length}.`);
  }
  if (GYM_HELD_BY_GP1.length + GYM_HELD_BY_GP2.length !== 4) {
    issues.push("Expected exactly 4 held dumbbells (2 pairs).");
  }
  return Object.freeze({
    valid: issues.length === 0,
    totalCount: GYM_DUMBBELLS.length,
    rackedCount: GYM_RACKED_DUMBBELLS.length,
    heldCount: GYM_HELD_BY_GP1.length + GYM_HELD_BY_GP2.length,
    issues: Object.freeze(issues),
  });
}
