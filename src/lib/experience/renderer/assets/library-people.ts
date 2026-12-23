import type { StandingReaderId, StudySeatId } from "./library-layout";

export type LibraryLaptopScreenVariant =
  | "notes-dark"
  | "docs-light"
  | "code-dark"
  | "chart-dark";

export type LibrarySeatedStudent = Readonly<{
  actorId: string;
  seatId: StudySeatId;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trouserColor: string;
  headphoneColor: string;
  laptopColor: string;
  screenVariant: LibraryLaptopScreenVariant;
  phaseOffsetSec: number;
  role: "typing" | "reading" | "discussing" | "listening";
}>;

export type LibraryStandingReader = Readonly<{
  actorId: string;
  readerId: StandingReaderId;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trouserColor: string;
  phaseOffsetSec: number;
}>;

/**
 * 4 seated anonymous study-group students — ALL wearing over-ear headphones
 * and working at open powered-on laptops around the round table.
 */
export const LIBRARY_SEATED_STUDENTS: readonly LibrarySeatedStudent[] =
  Object.freeze([
    Object.freeze({
      actorId: "library-c1",
      seatId: "C1",
      skinColor: "#C99B78",
      hairColor: "#1F1B1A",
      shirtColor: "#3D5065", // navy
      trouserColor: "#2C3036",
      headphoneColor: "#303537",
      laptopColor: "#B9BDBC",
      screenVariant: "code-dark",
      phaseOffsetSec: 0.4,
      role: "typing",
    }),
    Object.freeze({
      actorId: "library-c2",
      seatId: "C2",
      skinColor: "#D2A986",
      hairColor: "#2A201B",
      shirtColor: "#D8CFBE", // oatmeal
      trouserColor: "#31363E",
      headphoneColor: "#AEAFA9",
      laptopColor: "#3A4045",
      screenVariant: "docs-light",
      phaseOffsetSec: 1.9,
      role: "reading",
    }),
    Object.freeze({
      actorId: "library-c3",
      seatId: "C3",
      skinColor: "#B78362",
      hairColor: "#1A1615",
      shirtColor: "#75836A", // sage
      trouserColor: "#2A2E35",
      headphoneColor: "#303537",
      laptopColor: "#B9BDBC",
      screenVariant: "notes-dark",
      phaseOffsetSec: 3.1,
      role: "discussing",
    }),
    Object.freeze({
      actorId: "library-c4",
      seatId: "C4",
      skinColor: "#BA8664",
      hairColor: "#241D1B",
      shirtColor: "#80535B", // muted burgundy
      trouserColor: "#2E3238",
      headphoneColor: "#AEAFA9",
      laptopColor: "#B9BDBC",
      screenVariant: "chart-dark",
      phaseOffsetSec: 4.5,
      role: "listening",
    }),
  ]);

/**
 * 4 standing anonymous readers browsing/inspecting/holding books along stacks.
 */
export const LIBRARY_STANDING_READERS: readonly LibraryStandingReader[] =
  Object.freeze([
    Object.freeze({
      actorId: "library-p1",
      readerId: "P1",
      skinColor: "#C59470",
      hairColor: "#1F1B1A",
      shirtColor: "#537B78", // muted teal
      trouserColor: "#2A2E35",
      phaseOffsetSec: 0.0,
    }),
    Object.freeze({
      actorId: "library-p2",
      readerId: "P2",
      skinColor: "#AE7A58",
      hairColor: "#2A201B",
      shirtColor: "#707C83", // slate
      trouserColor: "#31363E",
      phaseOffsetSec: 2.2,
    }),
    Object.freeze({
      actorId: "library-p3",
      readerId: "P3",
      skinColor: "#D3A987",
      hairColor: "#241D1B",
      shirtColor: "#7B8F9F", // denim
      trouserColor: "#2C3036",
      phaseOffsetSec: 1.1,
    }),
    Object.freeze({
      actorId: "library-p4",
      readerId: "P4",
      skinColor: "#C1916D",
      hairColor: "#1A1615",
      shirtColor: "#AA7360", // muted rust
      trouserColor: "#2A2E35",
      phaseOffsetSec: 3.7,
    }),
  ]);

export function validateLibraryPeople(): Readonly<{
  valid: boolean;
  seatedCount: number;
  standingCount: number;
  headphonesCount: number;
  laptopsCount: number;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const s of [...LIBRARY_SEATED_STUDENTS, ...LIBRARY_STANDING_READERS]) {
    if (seen.has(s.actorId)) issues.push(`Duplicate actorId: ${s.actorId}`);
    seen.add(s.actorId);
  }
  return Object.freeze({
    valid: issues.length === 0,
    seatedCount: LIBRARY_SEATED_STUDENTS.length,
    standingCount: LIBRARY_STANDING_READERS.length,
    headphonesCount: LIBRARY_SEATED_STUDENTS.length, // all 4 wear headphones
    laptopsCount: LIBRARY_SEATED_STUDENTS.length, // all 4 have open laptops
    issues: Object.freeze(issues),
  });
}
