import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isGymAmbientActive,
  sampleBenchPressOffset,
  sampleCablePullOffset,
  sampleCurlAngle,
  sampleLegLeverAngle,
  sampleTurfStretchAngle,
} from "../../src/lib/experience/renderer/assets/gym-ambient";

describe("gym-ambient (C06)", () => {
  it("gates ambient activity strictly to visible, non-reduced-motion gym profile", () => {
    assert.equal(
      isGymAmbientActive({
        profile: "gym",
        documentVisible: true,
        reducedMotion: false,
      }),
      true,
    );
    assert.equal(
      isGymAmbientActive({
        profile: "library",
        documentVisible: true,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isGymAmbientActive({
        profile: "gym",
        documentVisible: false,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isGymAmbientActive({
        profile: "gym",
        documentVisible: true,
        reducedMotion: true,
      }),
      false,
    );
  });

  it("samples bounded finite motion offsets and calm static reduced-motion snapshots", () => {
    assert.equal(sampleBenchPressOffset(2, true), 0.04);
    assert.equal(sampleCurlAngle(2, 0, true), 0.28);
    assert.equal(sampleCablePullOffset(2, true), 0);
    assert.equal(sampleLegLeverAngle(2, true), 0.08);
    assert.equal(sampleTurfStretchAngle(2, true), 0.06);

    for (let t = 0; t <= 10; t += 0.25) {
      const bp = sampleBenchPressOffset(t, false);
      const curl = sampleCurlAngle(t, 1.4, false);
      const cp = sampleCablePullOffset(t, false);
      const ll = sampleLegLeverAngle(t, false);
      const ts = sampleTurfStretchAngle(t, false);
      assert.ok(Number.isFinite(bp) && bp >= 0.01 && bp <= 0.27);
      assert.ok(Number.isFinite(curl) && curl >= 0.14 && curl <= 1.51);
      assert.ok(Number.isFinite(cp) && cp >= 0 && cp <= 0.35);
      assert.ok(Number.isFinite(ll) && ll >= 0.05 && ll <= 0.63);
      assert.ok(Number.isFinite(ts) && Math.abs(ts) <= 0.25);
    }
  });
});
