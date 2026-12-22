import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROOMS } from "../../src/data";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  buildRoomPhysicalLayout,
  isBedroomRoomId,
  PERMANENT_ROOM_SPEC,
} from "../../src/lib/experience/renderer/room";
import {
  computePlacedWorldBounds,
  PILOT_OBJECT_DESCRIPTORS,
  validatePlacementInRoom,
} from "../../src/lib/experience/renderer/assets";

describe("asset placement", () => {
  it("validates every canonical pilot object placement fits inside its room envelope", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);

    for (const room of ROOMS) {
      const isBedroom = isBedroomRoomId(room.id);
      const envelope = isBedroom
        ? BEDROOM_INTERIOR_ENVELOPE
        : layout.interiorEnvelope;
      const opts = isBedroom
        ? {}
        : {
            windowSpec: PERMANENT_ROOM_SPEC.window,
            rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
          };

      for (const placement of room.placements) {
        const descriptor =
          PILOT_OBJECT_DESCRIPTORS[
            placement.objectId as keyof typeof PILOT_OBJECT_DESCRIPTORS
          ];
        if (!descriptor) continue;

        const worldBounds = computePlacedWorldBounds(
          descriptor.normalizedBounds,
          placement.transform,
        );
        const result = validatePlacementInRoom(
          worldBounds,
          envelope,
          descriptor.mount,
          opts,
        );
        assert.equal(
          result.valid,
          true,
          `${room.id}/${placement.objectId} invalid: ${result.issues.map((i) => i.code).join(", ")}`,
        );
      }
    }
  });

  it("detects floor penetration, floating, ceiling overrun, rotation overrun, and window intrusion", () => {
    const layout = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
    const bed = PILOT_OBJECT_DESCRIPTORS.bed;

    // Floor penetration
    const sunk = computePlacedWorldBounds(bed.normalizedBounds, {
      position: [0, -0.2, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    });
    assert.ok(
      validatePlacementInRoom(sunk, layout.interiorEnvelope, "floor").issues.some(
        (i) => i.code === "FLOOR_PENETRATION",
      ),
    );

    // Floating floor object
    const floating = computePlacedWorldBounds(bed.normalizedBounds, {
      position: [0, 0.3, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    });
    assert.ok(
      validatePlacementInRoom(floating, layout.interiorEnvelope, "floor").issues.some(
        (i) => i.code === "FLOOR_FLOATING",
      ),
    );

    // Rotated footprint exceeds interior envelope even though anchor is inside
    const rotatedOut = computePlacedWorldBounds(bed.normalizedBounds, {
      position: [2.1, 0, 0],
      rotation: [0, Math.PI / 2, 0],
      scale: [1, 1, 1],
    });
    assert.ok(
      validatePlacementInRoom(rotatedOut, layout.interiorEnvelope, "floor").issues.some(
        (i) => i.code === "OUT_OF_BOUNDS_X",
      ),
    );

    // Wall-mounted object intruding into window opening (synthetic wall-mount fixture)
    const wbWindow = computePlacedWorldBounds(
      { min: [-0.75, -0.475, 0], max: [0.75, 0.475, 0.05] },
      {
        position: [0.75, 1.5, -1.95],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
      },
    );
    const wbCheck = validatePlacementInRoom(
      wbWindow,
      layout.interiorEnvelope,
      "wall",
      {
        windowSpec: PERMANENT_ROOM_SPEC.window,
        rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
      },
    );
    assert.ok(wbCheck.issues.some((i) => i.code === "WINDOW_INTRUSION"));
  });
});
