import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateWorkspaceLayout,
  WORKSPACE_ALLOWED_ROLES,
  WORKSPACE_EXTENSION_STRIP,
  WORKSPACE_FAN_POSITION,
  WORKSPACE_FAN_RADIUS,
  WORKSPACE_FORBIDDEN_LAUNDRY_TERMS,
  WORKSPACE_SWING_SPEC,
} from "../../src/lib/experience/renderer/assets/workspace-layout";

describe("workspace-layout (C04)", () => {
  it("passes layout validation with 2 displays, 1 four-socket strip, and zero laundry roles", () => {
    const res = validateWorkspaceLayout();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.displayCount, 2);
    assert.equal(res.extensionStripCount, 1);
    assert.equal(res.socketCount, 4);

    assert.equal(WORKSPACE_EXTENSION_STRIP.count, 1);
    assert.equal(WORKSPACE_EXTENSION_STRIP.socketCount, 4);

    // Explicit owner cleanup assertion: zero clothes hanger / drying line / laundry
    for (const role of WORKSPACE_ALLOWED_ROLES) {
      for (const forbidden of WORKSPACE_FORBIDDEN_LAUNDRY_TERMS) {
        assert.equal(role.includes(forbidden), false, `Forbidden role ${role}`);
      }
    }
    assert.ok(WORKSPACE_ALLOWED_ROLES.includes("swing-suspension"));
    assert.ok(WORKSPACE_ALLOWED_ROLES.includes("swing-cushion"));
  });

  it("keeps ceiling fan swept blades clear of hanging swing suspension", () => {
    const dx = Math.abs(WORKSPACE_SWING_SPEC.beamMountX - WORKSPACE_FAN_POSITION[0]);
    assert.ok(dx > WORKSPACE_FAN_RADIUS + 0.5);
    assert.equal(WORKSPACE_SWING_SPEC.pivotY, 2.61);
  });
});
