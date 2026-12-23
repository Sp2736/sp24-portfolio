import type { Vec3 } from "../../../../domain";

export type GymActorId = "G-P1" | "G-P2" | "G-P3" | "G-P4" | "G-P5";

export type GymActorSpec = Readonly<{
  actorId: GymActorId;
  station: string;
  position: Vec3;
  yawRad: number;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trouserColor: string;
}>;

/**
 * 5 original anonymous gym users — plain unbranded athletic attire, zero
 * real faces, zero owner avatars, zero routine/fitness claims.
 */
export const GYM_ACTORS: readonly GymActorSpec[] = Object.freeze([
  Object.freeze({
    actorId: "G-P1",
    station: "gym-bench-incline-a",
    position: Object.freeze([-1.8, 0, -1.55]) as Vec3,
    yawRad: 0,
    skinColor: "#C99B78",
    hairColor: "#1F1B1A",
    shirtColor: "#353C40", // charcoal
    trouserColor: "#24272A",
  }),
  Object.freeze({
    actorId: "G-P2",
    station: "gym-dumbbell-rack",
    position: Object.freeze([0.05, 0, -2.2]) as Vec3,
    yawRad: 0, // faces -Z toward rack
    skinColor: "#B78362",
    hairColor: "#2A201B",
    shirtColor: "#3B4D60", // navy
    trouserColor: "#282C30",
  }),
  Object.freeze({
    actorId: "G-P3",
    station: "gym-cable-station",
    position: Object.freeze([-2.95, 0, 0.65]) as Vec3,
    yawRad: Math.PI / 2, // faces -X toward cable station
    skinColor: "#D2A986",
    hairColor: "#1A1615",
    shirtColor: "#76836B", // sage
    trouserColor: "#2B2E33",
  }),
  Object.freeze({
    actorId: "G-P4",
    station: "gym-red-machine-m1",
    position: Object.freeze([2.85, 0, -2.05]) as Vec3,
    yawRad: Math.PI / 2,
    skinColor: "#AE7A58",
    hairColor: "#241D1B",
    shirtColor: "#81505A", // muted maroon
    trouserColor: "#26292D",
  }),
  Object.freeze({
    actorId: "G-P5",
    station: "gym-turf-mat",
    position: Object.freeze([0.65, 0, 1.55]) as Vec3,
    yawRad: -0.45,
    skinColor: "#C59470",
    hairColor: "#1F1B1A",
    shirtColor: "#A6A8A3", // plain neutral grey
    trouserColor: "#2C3034",
  }),
]);

export function validateGymPeople(): Readonly<{
  valid: boolean;
  count: number;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const a of GYM_ACTORS) {
    if (seen.has(a.actorId)) issues.push(`Duplicate actorId: ${a.actorId}`);
    seen.add(a.actorId);
  }
  return Object.freeze({
    valid: issues.length === 0,
    count: GYM_ACTORS.length,
    issues: Object.freeze(issues),
  });
}
