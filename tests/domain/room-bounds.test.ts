import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildRoomPhysicalLayout,
  computeProjectedRoomBounds,
  PERMANENT_ROOM_SPEC,
  resolveRoomCameraFit,
  ROOM_CAMERA_SPEC,
} from "../../src/lib/experience/renderer";

describe("room-bounds and room camera fit", () => {
  it("computes positive finite projected bounds enclosing full room height and lip", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    const projected = computeProjectedRoomBounds(
      layout.bounds,
      ROOM_CAMERA_SPEC.position,
      ROOM_CAMERA_SPEC.target,
    );
    assert.ok(projected);
    assert.ok(projected.projectedWidth > PERMANENT_ROOM_SPEC.interiorWidth);
    assert.ok(projected.projectedHeight > PERMANENT_ROOM_SPEC.wallHeight);
    assert.ok(projected.minDepth > 0);
    assert.ok(projected.maxDepth > projected.minDepth);
  });

  it("rejects degenerate camera direction and invalid viewport dimensions", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    // Camera directly above target along world up [0, 1, 0]
    assert.equal(
      computeProjectedRoomBounds(layout.bounds, [0, 10, 0], [0, 0, 0]),
      null,
    );
    assert.equal(resolveRoomCameraFit(layout.bounds, 0, 720), null);
    assert.equal(resolveRoomCameraFit(layout.bounds, 1280, -10), null);
    assert.equal(resolveRoomCameraFit(layout.bounds, Number.NaN, 720), null);
  });

  it("fits wide, square, and portrait viewports monotonically with padding", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    const laptop = resolveRoomCameraFit(layout.bounds, 740, 620);
    const mobile = resolveRoomCameraFit(layout.bounds, 360, 320);
    const tall = resolveRoomCameraFit(layout.bounds, 300, 600);

    assert.ok(laptop && mobile && tall);
    assert.ok(laptop.near >= 0.1 && laptop.far > laptop.near);
    assert.ok(mobile.viewWidth > 0 && mobile.viewHeight > 0);
    assert.ok(tall.viewHeight > laptop.viewHeight);
  });
});
