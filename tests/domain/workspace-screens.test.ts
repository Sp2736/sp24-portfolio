import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateWorkspaceDisplays,
  WORKSPACE_DISPLAYS,
} from "../../src/lib/experience/renderer/assets/workspace-screens";

describe("workspace-screens (C04)", () => {
  it("enforces EXACTLY TWO powered-on physical displays: laptop-code & 60/40 pc-split", () => {
    const res = validateWorkspaceDisplays();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.count, 2);
    assert.equal(WORKSPACE_DISPLAYS.length, 2);

    const laptop = WORKSPACE_DISPLAYS.find((d) => d.id === "laptop-code");
    const pc = WORKSPACE_DISPLAYS.find((d) => d.id === "pc-split");
    assert.ok(laptop && pc);
    assert.equal(laptop.poweredOn, true);
    assert.equal(pc.poweredOn, true);
    assert.equal(laptop.role, "coding");
    assert.equal(pc.role, "analytics-and-music");

    // Single physical PC monitor split 60% analytics / 40% music
    assert.equal(pc.panes.length, 2);
    assert.ok(Math.abs(pc.panes[0].uMax - pc.panes[0].uMin - 0.6) < 1e-6);
    assert.ok(Math.abs(pc.panes[1].uMax - pc.panes[1].uMin - 0.4) < 1e-6);
  });
});
