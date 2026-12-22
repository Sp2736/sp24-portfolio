import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isClassroomAmbientActive,
  sampleFanAngleRad,
  sampleLecturerArmAngle,
  sampleRaisedHandAngle,
} from "../../src/lib/experience/renderer/assets/classroom-ambient";

describe("classroom-ambient (C02)", () => {
  it("gates ambient activity strictly to visible, non-reduced-motion classroom profile", () => {
    assert.equal(
      isClassroomAmbientActive({
        profile: "classroom",
        documentVisible: true,
        reducedMotion: false,
      }),
      true,
    );
    assert.equal(
      isClassroomAmbientActive({
        profile: "commute",
        documentVisible: true,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isClassroomAmbientActive({
        profile: "classroom",
        documentVisible: false,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isClassroomAmbientActive({
        profile: "classroom",
        documentVisible: true,
        reducedMotion: true,
      }),
      false,
    );
  });

  it("produces bounded deterministic fan, lecturer, and hand-raise angles", () => {
    // Reduced motion returns stable snapshots
    assert.equal(sampleFanAngleRad(10, true), 0.35);
    assert.equal(sampleLecturerArmAngle(10, true), 0.25);
    assert.equal(sampleRaisedHandAngle(10, true), 2.4);

    // Live sampling stays finite and within envelope
    for (let t = 0; t <= 12; t += 0.25) {
      const fan = sampleFanAngleRad(t, false);
      const arm = sampleLecturerArmAngle(t, false);
      const hand = sampleRaisedHandAngle(t, false);

      assert.ok(Number.isFinite(fan) && fan >= 0 && fan < Math.PI * 2);
      assert.ok(Number.isFinite(arm) && arm >= 0.15 && arm <= 0.81);
      assert.ok(Number.isFinite(hand) && hand >= 0.29 && hand <= 2.41);
    }

    // Invalid negative / NaN time falls back safely
    assert.equal(sampleFanAngleRad(Number.NaN, false), 0.35);
    assert.equal(sampleLecturerArmAngle(-1, false), 0.25);
    assert.equal(sampleRaisedHandAngle(-1, false), 2.4);
  });
});
