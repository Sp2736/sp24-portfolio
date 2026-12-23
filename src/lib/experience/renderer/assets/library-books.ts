import { LIBRARY_BOOK_PALETTE } from "../room/library-profile";
import { LIBRARY_RACKS, type LibraryRackId } from "./library-layout";

export type LibraryBookInstance = Readonly<{
  bookId: string;
  rackId: LibraryRackId;
  face: 1 | -1;
  tierIndex: number;
  bayIndex: 0 | 1;
  /** Local coordinates inside its parent rack group */
  x: number;
  y: number; // bottom of book resting strictly on shelfTopY
  z: number; // center Z of book on its face
  width: number; // spine thickness along X
  height: number; // Y
  depth: number; // Z
  color: string;
  tiltZ: number;
}>;

export type ReservedBookSpec = Readonly<{
  bookId: "lib-pick-a" | "lib-reader-open";
  rackId: LibraryRackId;
  face: 1 | -1;
  tierIndex: number;
  /** Room-local coordinates of book center when seated at rest on shelf */
  restCenterX: number;
  restBottomY: number;
  restCenterZ: number;
  width: number;
  height: number;
  depth: number;
  color: string;
}>;

/**
 * Single authoritative reserved volume #1: P1 full deterministic pick/inspect/return cycle.
 * Excluded strictly from static instanced book batch so it never duplicates.
 */
export const LIB_PICK_BOOK_A: ReservedBookSpec = Object.freeze({
  bookId: "lib-pick-a",
  rackId: "A",
  face: 1, // +Z face
  tierIndex: 3, // Y = 1.26 m (reachable shoulder/chest height!)
  restCenterX: -2.75,
  restBottomY: 1.26,
  restCenterZ: -2.35 + 0.165, // face inset ~0.02 from +0.28 edge
  width: 0.045,
  height: 0.22,
  depth: 0.19,
  color: "#B45D42", // distinct warm brick cover
});

/**
 * Single authoritative reserved volume #2: held open permanently by P3.
 * Its source slot on Stack B (+Z, tier Y=1.26, X=-2.42) stays intentionally VACANT!
 */
export const LIB_READER_OPEN_BOOK: ReservedBookSpec = Object.freeze({
  bookId: "lib-reader-open",
  rackId: "B",
  face: 1,
  tierIndex: 3,
  restCenterX: -2.42,
  restBottomY: 1.26,
  restCenterZ: -0.45 + 0.165,
  width: 0.044,
  height: 0.22,
  depth: 0.19,
  color: "#4E7B80", // distinct teal cover
});

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically packs original muted-color book volumes across all 3 racks,
 * 2 bays, 2 faces, and every shelf tier — skipping reserved dynamic/held slots
 * with clean physical clearance so zero books ever duplicate or clip shelves.
 */
export function generateLibraryStaticBooks(
  rackId: LibraryRackId,
): readonly LibraryBookInstance[] {
  const rack = LIBRARY_RACKS.find((r) => r.id === rackId);
  if (!rack) return [];

  const seed = rackId === "A" ? 104729 : rackId === "B" ? 130003 : 179424;
  const rng = mulberry32(seed);
  const books: LibraryBookInstance[] = [];

  const uprightHalf = 0.02;
  const dividerHalf = 0.018;
  const bayInnerLen = rack.lengthX / 2 - uprightHalf - dividerHalf - 0.02;
  const bayStarts: readonly [number, number] = [
    -rack.lengthX / 2 + uprightHalf + 0.02,
    dividerHalf + 0.01,
  ];

  rack.shelfTopYs.forEach((shelfY, tierIndex) => {
    const nextShelfY =
      tierIndex < rack.shelfTopYs.length - 1
        ? rack.shelfTopYs[tierIndex + 1] - 0.032
        : rack.heightY - 0.04;
    const maxBookH = Math.max(0.18, nextShelfY - shelfY - 0.04);

    for (const face of [1, -1] as const) {
      for (const bayIndex of [0, 1] as const) {
        let cursor = bayStarts[bayIndex];
        const bayEnd = cursor + bayInnerLen;
        let idx = 0;

        while (cursor < bayEnd - 0.06) {
          // Occasional natural small gap between series
          if (rng() < 0.08) {
            cursor += 0.04 + rng() * 0.05;
            if (cursor >= bayEnd - 0.05) break;
          }

          const width = 0.03 + rng() * 0.036;
          if (cursor + width > bayEnd) break;

          const worldCenterX = rack.centerX + cursor + width / 2;

          // Exclude reserved pick & held book slots cleanly (with ±0.03m gap!)
          const hitsPick =
            rackId === LIB_PICK_BOOK_A.rackId &&
            face === LIB_PICK_BOOK_A.face &&
            tierIndex === LIB_PICK_BOOK_A.tierIndex &&
            Math.abs(worldCenterX - LIB_PICK_BOOK_A.restCenterX) <
              LIB_PICK_BOOK_A.width / 2 + width / 2 + 0.025;

          const hitsHeld =
            rackId === LIB_READER_OPEN_BOOK.rackId &&
            face === LIB_READER_OPEN_BOOK.face &&
            tierIndex === LIB_READER_OPEN_BOOK.tierIndex &&
            Math.abs(worldCenterX - LIB_READER_OPEN_BOOK.restCenterX) <
              LIB_READER_OPEN_BOOK.width / 2 + width / 2 + 0.025;

          if (hitsPick || hitsHeld) {
            cursor += width + 0.012;
            continue;
          }

          const height = Math.min(maxBookH, 0.17 + rng() * 0.1);
          const depth = 0.15 + rng() * 0.075;
          const color =
            LIBRARY_BOOK_PALETTE[
              Math.floor(rng() * LIBRARY_BOOK_PALETTE.length)
            ];
          const localZ = face * (rack.depthZ / 2 - depth / 2 - 0.02);

          books.push(
            Object.freeze({
              bookId: `lib-${rackId.toLowerCase()}-${face > 0 ? "p" : "m"}-t${tierIndex}-b${bayIndex}-${idx}`,
              rackId,
              face,
              tierIndex,
              bayIndex,
              x: cursor + width / 2,
              y: shelfY,
              z: localZ,
              width,
              height,
              depth,
              color,
              tiltZ: 0,
            }),
          );

          cursor += width + 0.004 + rng() * 0.006;
          idx += 1;
        }
      }
    }
  });

  return Object.freeze(books);
}

export const LIBRARY_STATIC_BOOKS_A = generateLibraryStaticBooks("A");
export const LIBRARY_STATIC_BOOKS_B = generateLibraryStaticBooks("B");
export const LIBRARY_STATIC_BOOKS_C = generateLibraryStaticBooks("C");
export const LIBRARY_TOTAL_STATIC_BOOKS =
  LIBRARY_STATIC_BOOKS_A.length +
  LIBRARY_STATIC_BOOKS_B.length +
  LIBRARY_STATIC_BOOKS_C.length;
