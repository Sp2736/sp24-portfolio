import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COMMUTE_PARALLAX_SPEEDS,
  isCommuteAmbientActive,
  sampleAmbientCue,
  sampleParallaxOffset,
} from "../../src/lib/experience/renderer/assets";

describe("commute-ambient", () => {
  it("evaluates periodic silent cues smoothly and suppresses on reducedMotion", () => {
    const active = sampleAmbientCue(0.8, "zzz", 0, false);
    assert.equal(active.visible, true);
    assert.ok(active.opacity > 0 && active.opacity <= 1);
    assert.ok(active.offsetY > 0);

    const offWindow = sampleAmbientCue(4.0, "zzz", 0, false);
    assert.equal(offWindow.visible, false);
    assert.equal(offWindow.opacity, 0);

    const reduced = sampleAmbientCue(0.8, "haha", 0, true);
    assert.equal(reduced.visible, false);
    assert.equal(reduced.opacity, 0);
  });

  it("wraps parallax offsets strictly inside [0, span) without accumulation drift", () => {
    const span = 5.0;
    for (const t of [0, 0.5, 10, 1000, 1e6]) {
      const off = sampleParallaxOffset(t, COMMUTE_PARALLAX_SPEEDS.nearRoadMps, span);
      assert.ok(Number.isFinite(off) && off >= 0 && off < span);
    }
    assert.equal(sampleParallaxOffset(0, 0.5, 0), 0);
    assert.equal(sampleParallaxOffset(-5, 0.5, 5), 0);
  });

  it("gates continuous ambient loop strictly to visible, non-reduced commute profile", () => {
    assert.equal(
      isCommuteAmbientActive({ profile: "commute", documentVisible: true, reducedMotion: false }),
      true,
    );
    assert.equal(
      isCommuteAmbientActive({ profile: "bedroom", documentVisible: true, reducedMotion: false }),
      false,
    );
    assert.equal(
      isCommuteAmbientActive({ profile: "standard", documentVisible: true, reducedMotion: false }),
      false,
    );
    assert.equal(
      isCommuteAmbientActive({ profile: "commute", documentVisible: false, reducedMotion: false }),
      false,
    );
    assert.equal(
      isCommuteAmbientActive({ profile: "commute", documentVisible: true, reducedMotion: true }),
      false,
    );
  });
});
