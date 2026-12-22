import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isWorkspaceAmbientActive,
  sampleWorkspaceClockAngles,
  sampleWorkspaceFanAngleRad,
  sampleWorkspaceSwingAngleRad,
} from "../../src/lib/experience/renderer/assets/workspace-ambient";

describe("workspace-ambient (C04)", () => {
  it("gates ambient activity strictly to visible, non-reduced-motion workspace profile", () => {
    assert.equal(
      isWorkspaceAmbientActive({
        profile: "workspace",
        documentVisible: true,
        reducedMotion: false,
      }),
      true,
    );
    assert.equal(
      isWorkspaceAmbientActive({
        profile: "laboratory",
        documentVisible: true,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isWorkspaceAmbientActive({
        profile: "workspace",
        documentVisible: false,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isWorkspaceAmbientActive({
        profile: "workspace",
        documentVisible: true,
        reducedMotion: true,
      }),
      false,
    );
  });

  it("samples bounded finite fan/swing angles and deterministic canonical clock hands", () => {
    assert.equal(sampleWorkspaceFanAngleRad(5, true), 0.45);
    assert.equal(sampleWorkspaceSwingAngleRad(5, true), 0);

    const maxSwingRad = (1.2 * Math.PI) / 180 + 1e-6;
    for (let t = 0; t <= 10; t += 0.25) {
      const fan = sampleWorkspaceFanAngleRad(t, false);
      const swing = sampleWorkspaceSwingAngleRad(t, false);
      assert.ok(Number.isFinite(fan) && fan >= 0 && fan < Math.PI * 2);
      assert.ok(Number.isFinite(swing) && Math.abs(swing) <= maxSwingRad);
    }

    // 23:00 (1380 min): minute hand at 0, hour hand at 11/12 of full turn
    const c = sampleWorkspaceClockAngles(1380);
    assert.equal(Math.abs(c.minuteRad), 0);
    assert.ok(Math.abs(c.hourRad - -((11 / 12) * Math.PI * 2)) < 1e-6);
  });
});
