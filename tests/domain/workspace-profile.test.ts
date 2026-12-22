import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildWorkspacePhysicalLayout,
  findWorkspaceWallOverlaps,
  isWorkspaceChapterId,
  isWorkspaceRoomId,
  WORKSPACE_INTERIOR_ENVELOPE,
  WORKSPACE_NORMALIZED_HULL,
  WORKSPACE_PROFILE_SPEC,
} from "../../src/lib/experience/renderer/room/workspace-profile";
import { PERMANENT_ROOM_SPEC } from "../../src/lib/experience/renderer/room/room-spec";

describe("workspace-profile (C04)", () => {
  it("normalizes local 4.90x3.80x2.75m home workspace uniformly inside shared plinth", () => {
    assert.equal(WORKSPACE_PROFILE_SPEC.localLengthX, 4.9);
    assert.equal(WORKSPACE_PROFILE_SPEC.localDepthZ, 3.8);
    assert.equal(WORKSPACE_PROFILE_SPEC.localHeightY, 2.75);
    assert.equal(WORKSPACE_PROFILE_SPEC.uniformScale, 0.97);

    assert.ok(Math.abs(WORKSPACE_NORMALIZED_HULL.widthX - 4.753) < 1e-6);
    assert.ok(Math.abs(WORKSPACE_NORMALIZED_HULL.depthZ - 3.686) < 1e-6);
    assert.ok(Math.abs(WORKSPACE_NORMALIZED_HULL.heightY - 2.6675) < 1e-6);

    assert.ok(WORKSPACE_NORMALIZED_HULL.widthX < PERMANENT_ROOM_SPEC.interiorWidth);
    assert.ok(WORKSPACE_NORMALIZED_HULL.depthZ < PERMANENT_ROOM_SPEC.interiorDepth);
    assert.ok(WORKSPACE_NORMALIZED_HULL.heightY < PERMANENT_ROOM_SPEC.wallHeight);
  });

  it("builds non-overlapping walls, floor at Y=0, and structural beam supporting swing", () => {
    const layout = buildWorkspacePhysicalLayout(WORKSPACE_PROFILE_SPEC);
    const segments = [
      ...layout.floorBoxes,
      ...layout.deskWallBoxes,
      ...layout.windowWallBoxes,
      ...layout.ceilingBoxes,
    ];
    assert.deepEqual(findWorkspaceWallOverlaps(segments), []);

    const floor = layout.floorBoxes[0];
    assert.ok(floor);
    assert.ok(Math.abs(floor.center[1] + floor.size[1] / 2) < 1e-6);

    const swingBeam = layout.ceilingBoxes.find((b) => b.id === "ws-swing-beam");
    assert.ok(swingBeam);
    // Swing beam bottom sits at Y = 2.61 matching swing pivotY
    assert.ok(Math.abs(swingBeam.center[1] - swingBeam.size[1] / 2 - 2.61) < 1e-6);

    assert.equal(isWorkspaceChapterId("engineering"), true);
    assert.equal(isWorkspaceChapterId("professional"), true);
    assert.equal(isWorkspaceChapterId("creative"), false);
    assert.equal(isWorkspaceRoomId("developer-studio"), true);
    assert.equal(isWorkspaceRoomId("office"), true);
    assert.equal(isWorkspaceRoomId("creative-studio"), false);
    assert.equal(WORKSPACE_INTERIOR_ENVELOPE.min[1], 0);
  });
});
