import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROOMS } from "../../src/data";
import {
  buildRoomPhysicalLayout,
  PERMANENT_ROOM_SPEC,
  validateRoomShellSpec,
  type ArchitecturalBox,
} from "../../src/lib/experience/renderer";

function boxExtents(box: ArchitecturalBox) {
  return {
    minX: box.center[0] - box.size[0] / 2,
    maxX: box.center[0] + box.size[0] / 2,
    minY: box.center[1] - box.size[1] / 2,
    maxY: box.center[1] + box.size[1] / 2,
    minZ: box.center[2] - box.size[2] / 2,
    maxZ: box.center[2] + box.size[2] / 2,
  };
}

function boxesOverlapVolume(a: ArchitecturalBox, b: ArchitecturalBox): boolean {
  const ea = boxExtents(a);
  const eb = boxExtents(b);
  const eps = 1e-6;
  return (
    Math.min(ea.maxX, eb.maxX) - Math.max(ea.minX, eb.minX) > eps &&
    Math.min(ea.maxY, eb.maxY) - Math.max(ea.minY, eb.minY) > eps &&
    Math.min(ea.maxZ, eb.maxZ) - Math.max(ea.minZ, eb.minZ) > eps
  );
}

describe("room-layout", () => {
  it("builds deterministic layout with Y=0 floor top, valid plinth, and unique IDs", () => {
    const layoutA = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    const layoutB = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    assert.deepEqual(layoutA, layoutB);

    const all = [
      ...layoutA.foundation,
      ...layoutA.walls,
      ...layoutA.windowFrame,
      layoutA.glazing,
      ...layoutA.finishes,
    ];
    const ids = new Set(all.map((b) => b.id));
    assert.equal(ids.size, all.length);

    const planks = layoutA.finishes.filter((b) => b.materialRole === "floor-timber");
    assert.equal(planks.length, PERMANENT_ROOM_SPEC.plankCount);
    for (const plank of planks) {
      assert.ok(Math.abs(boxExtents(plank).maxY - 0) < 1e-9);
    }

    const plinth = layoutA.foundation.find((b) => b.id === "plinth-base");
    assert.ok(plinth);
    assert.ok(boxExtents(plinth).minY < 0);
  });

  it("places walls on -X and -Z without corner overlap and keeps +X/+Z open", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    for (const wall of layout.walls) {
      const ext = boxExtents(wall);
      assert.ok(ext.minY >= 0);
      assert.ok(ext.maxY <= PERMANENT_ROOM_SPEC.wallHeight + 1e-9);
      const isRear = ext.maxZ <= -PERMANENT_ROOM_SPEC.interiorDepth / 2 + 1e-9;
      const isSide = ext.maxX <= -PERMANENT_ROOM_SPEC.interiorWidth / 2 + 1e-9;
      assert.ok(isRear || isSide, `Wall ${wall.id} must lie on -Z or -X`);
    }

    for (let i = 0; i < layout.walls.length; i += 1) {
      for (let j = i + 1; j < layout.walls.length; j += 1) {
        assert.equal(
          boxesOverlapVolume(layout.walls[i], layout.walls[j]),
          false,
          `Walls ${layout.walls[i].id} and ${layout.walls[j].id} overlap`,
        );
      }
    }
  });

  it("segments rear wall around an unobstructed window aperture", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    const { window: win } = PERMANENT_ROOM_SPEC;
    const winBox: ArchitecturalBox = {
      id: "opening-check",
      center: [
        win.centerX,
        win.sillHeight + win.height / 2,
        -PERMANENT_ROOM_SPEC.interiorDepth / 2 - PERMANENT_ROOM_SPEC.wallThickness / 2,
      ],
      size: [win.width - 0.01, win.height - 0.01, PERMANENT_ROOM_SPEC.wallThickness],
      materialRole: "window-glazing",
    };

    for (const wall of layout.walls) {
      assert.equal(
        boxesOverlapVolume(wall, winBox),
        false,
        `Wall ${wall.id} occludes window aperture`,
      );
    }
  });

  it("encloses all canonical registry placement anchors inside interiorEnvelope", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    const { min, max } = layout.interiorEnvelope;

    for (const room of ROOMS) {
      for (const placement of room.placements) {
        const [x, y, z] = placement.transform.position;
        assert.ok(
          x >= min[0] && x <= max[0],
          `${room.id}/${placement.objectId} x=${x} outside [${min[0]}, ${max[0]}]`,
        );
        assert.ok(
          y >= min[1] && y <= max[1],
          `${room.id}/${placement.objectId} y=${y} outside [${min[1]}, ${max[1]}]`,
        );
        assert.ok(
          z >= min[2] && z <= max[2],
          `${room.id}/${placement.objectId} z=${z} outside [${min[2]}, ${max[2]}]`,
        );
      }
    }
  });

  it("rejects invalid room specs", () => {
    assert.throws(
      () =>
        validateRoomShellSpec({
          ...PERMANENT_ROOM_SPEC,
          wallHeight: -1,
        }),
      RangeError,
    );
    assert.throws(
      () =>
        validateRoomShellSpec({
          ...PERMANENT_ROOM_SPEC,
          window: {
            ...PERMANENT_ROOM_SPEC.window,
            centerX: 2.4,
          },
        }),
      RangeError,
    );
  });
});
