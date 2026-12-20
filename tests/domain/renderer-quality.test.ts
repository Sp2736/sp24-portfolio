import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveRenderQuality } from "../../src/lib/experience/renderer";

describe("renderer quality", () => {
  it("preserves DPR 1 and caps high DPR conservatively on desktop and mobile", () => {
    assert.deepEqual(
      resolveRenderQuality({ devicePixelRatio: 1, width: 1280, height: 720 }),
      { dpr: 1, antialias: true, shadows: false },
    );
    assert.deepEqual(
      resolveRenderQuality({ devicePixelRatio: 2.5, width: 1280, height: 720 }),
      { dpr: 1.5, antialias: true, shadows: false },
    );
    assert.deepEqual(
      resolveRenderQuality({ devicePixelRatio: 3, width: 390, height: 844 }),
      { dpr: 1, antialias: true, shadows: false },
    );
  });

  it("handles non-finite or non-positive inputs safely", () => {
    const invalid = resolveRenderQuality({
      devicePixelRatio: Number.NaN,
      width: -100,
      height: 0,
    });
    assert.equal(Number.isFinite(invalid.dpr), true);
    assert.equal(invalid.dpr, 1);
  });
});
