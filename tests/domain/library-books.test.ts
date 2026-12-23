import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LIB_PICK_BOOK_A,
  LIB_READER_OPEN_BOOK,
  LIBRARY_STATIC_BOOKS_A,
  LIBRARY_STATIC_BOOKS_B,
  LIBRARY_STATIC_BOOKS_C,
  LIBRARY_TOTAL_STATIC_BOOKS,
} from "../../src/lib/experience/renderer/assets/library-books";
import { LIBRARY_RACKS } from "../../src/lib/experience/renderer/assets/library-layout";

describe("library-books (C05)", () => {
  it("packs hundreds of unique deterministic volumes with zero overlap on reserved dynamic/held slots", () => {
    assert.ok(LIBRARY_TOTAL_STATIC_BOOKS > 400, `Expected >400 books, got ${LIBRARY_TOTAL_STATIC_BOOKS}`);

    const all = [
      ...LIBRARY_STATIC_BOOKS_A,
      ...LIBRARY_STATIC_BOOKS_B,
      ...LIBRARY_STATIC_BOOKS_C,
    ];
    const ids = new Set<string>();
    for (const b of all) {
      assert.equal(ids.has(b.bookId), false, `Duplicate bookId: ${b.bookId}`);
      ids.add(b.bookId);
      assert.ok(b.width > 0 && b.height > 0 && b.depth > 0);
    }

    // Ensure static batch excludes lib-pick-a slot strictly (zero duplicate book!)
    const rackA = LIBRARY_RACKS[0];
    for (const b of LIBRARY_STATIC_BOOKS_A) {
      if (b.face === LIB_PICK_BOOK_A.face && b.tierIndex === LIB_PICK_BOOK_A.tierIndex) {
        const wx = rackA.centerX + b.x;
        assert.ok(
          Math.abs(wx - LIB_PICK_BOOK_A.restCenterX) >= LIB_PICK_BOOK_A.width / 2 + b.width / 2,
          `Static book ${b.bookId} collides with reserved lib-pick-a slot`,
        );
      }
    }

    // Ensure static batch excludes lib-reader-open vacant slot strictly
    const rackB = LIBRARY_RACKS[1];
    for (const b of LIBRARY_STATIC_BOOKS_B) {
      if (
        b.face === LIB_READER_OPEN_BOOK.face &&
        b.tierIndex === LIB_READER_OPEN_BOOK.tierIndex
      ) {
        const wx = rackB.centerX + b.x;
        assert.ok(
          Math.abs(wx - LIB_READER_OPEN_BOOK.restCenterX) >=
            LIB_READER_OPEN_BOOK.width / 2 + b.width / 2,
          `Static book ${b.bookId} collides with vacant lib-reader-open slot`,
        );
      }
    }
  });
});
