import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isLaboratoryAmbientActive,
  sampleLabFanAngleRad,
  sampleMentorArmAngle,
  sampleTypingWristOffset,
} from "../../src/lib/experience/renderer/assets/laboratory-ambient";

describe("laboratory-ambient (C03 L1)", () => {
  it("gates ambient activity strictly to visible, non-reduced-motion laboratory profile", () => {
    assert.equal(
      isLaboratoryAmbientActive({
        profile: "laboratory",
        documentVisible: true,
        reducedMotion: false,
      }),
      true,
    );
    assert.equal(
      isLaboratoryAmbientActive({
        profile: "classroom",
        documentVisible: true,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isLaboratoryAmbientActive({
        profile: "laboratory",
        documentVisible: false,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isLaboratoryAmbientActive({
        profile: "laboratory",
        documentVisible: true,
        reducedMotion: true,
      }),
      false,
    );
  });

  it("samples bounded finite fan, typing wrist, and mentor gesture values", () => {
    assert.equal(sampleLabFanAngleRad(5, true), 0.42);
    assert.equal(sampleTypingWristOffset(5, 1.2, true), 0);
    assert.equal(sampleMentorArmAngle(5, true), 0.22);

    for (let t = 0; t <= 10; t += 0.25) {
      const fan = sampleLabFanAngleRad(t, false);
      const wrist = sampleTypingWristOffset(t, 0.7, false);
      const arm = sampleMentorArmAngle(t, false);

      assert.ok(Number.isFinite(fan) && fan >= 0 && fan < Math.PI * 2);
      assert.ok(Number.isFinite(wrist) && Math.abs(wrist) <= 0.013);
      assert.ok(Number.isFinite(arm) && arm >= 0.14 && arm <= 0.73);
    }

    assert.equal(sampleLabFanAngleRad(Number.NaN, false), 0.42);
    assert.equal(sampleTypingWristOffset(-1, 0, false), 0);
    assert.equal(sampleMentorArmAngle(-1, false), 0.22);
  });
});
