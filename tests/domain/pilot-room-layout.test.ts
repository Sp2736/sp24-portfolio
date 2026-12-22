import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  auditPilotVerticalSlice,
  buildRoomPhysicalLayout,
  computeAabbOverlap,
  PERMANENT_ROOM_SPEC,
} from "../../src/lib/experience/renderer/room";
import {
  computePlacedWorldBounds,
  PILOT_OBJECT_DESCRIPTORS,
} from "../../src/lib/experience/renderer/assets";

const LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
const OPTS = {
  windowSpec: PERMANENT_ROOM_SPEC.window,
  rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
};

describe("pilot-room-layout", () => {
  it("passes full vertical-slice layout audit with zero overlaps, zero diagnostics, and room budgets met", () => {
    const audit = auditPilotVerticalSlice(
      experienceRegistry,
      LAYOUT.interiorEnvelope,
      OPTS,
    );

    assert.equal(audit.valid, true, JSON.stringify(audit, null, 2));
    assert.equal(audit.morningClosingMatch, true);
    assert.equal(audit.sharedWhiteboardMoveSafe, true);
    assert.equal(audit.sharedWhiteboardSweptOverlaps.length, 0);

    for (const ch of audit.chapters) {
      assert.equal(ch.valid, true, `${ch.chapterId} failed layout audit`);
      assert.equal(ch.diagnosticCodes.length, 0);
      assert.equal(ch.overlaps.length, 0);
      assert.ok(ch.meshCount <= 35, `${ch.chapterId} exceeds 35-mesh target (${ch.meshCount})`);
      assert.ok(ch.triangleCount <= 60000, `${ch.chapterId} exceeds 60k triangle ceiling`);
    }
  });

  it("keeps freestanding whiteboard strictly clear of rear wall and rear window X span in both academic chapters", () => {
    const winMinX =
      PERMANENT_ROOM_SPEC.window.centerX - PERMANENT_ROOM_SPEC.window.width / 2;
    const wbDesc = PILOT_OBJECT_DESCRIPTORS.whiteboard;
    assert.equal(wbDesc.mount, "floor");

    for (const roomId of ["classroom", "laboratory"] as const) {
      const room = experienceRegistry.rooms.find((r) => r.id === roomId)!;
      const wb = room.placements.find((p) => p.objectId === "whiteboard")!;
      assert.equal(wb.transform.position[1], 0);

      const box = computePlacedWorldBounds(wbDesc.normalizedBounds, wb.transform);
      assert.ok(
        box.max[0] < winMinX,
        `${roomId} whiteboard maxX=${box.max[0]} should stay left of window minX=${winMinX}`,
      );
      assert.ok(
        box.min[2] > LAYOUT.interiorEnvelope.min[2],
        `${roomId} whiteboard minZ=${box.min[2]} must stay forward of rear wall interior Z`,
      );
    }
  });

  it("verifies bedroom bed/wardrobe spacing and gym bench/weights separation", () => {
    const bedroom = experienceRegistry.rooms.find((r) => r.id === "bedroom")!;
    const bed = bedroom.placements.find((p) => p.objectId === "bed")!;
    const wardrobe = bedroom.placements.find((p) => p.objectId === "bedroom-wardrobe")!;
    const bedBox = computePlacedWorldBounds(
      PILOT_OBJECT_DESCRIPTORS.bed.normalizedBounds,
      bed.transform,
    );
    const wardrobeBox = computePlacedWorldBounds(
      PILOT_OBJECT_DESCRIPTORS["bedroom-wardrobe"].normalizedBounds,
      wardrobe.transform,
    );
    const bedWardrobeGap = wardrobeBox.min[0] - bedBox.max[0];
    assert.ok(
      bedWardrobeGap > 0.08 && bedWardrobeGap < 0.25,
      `Unexpected bed-wardrobe gap: ${bedWardrobeGap}`,
    );

    const gym = experienceRegistry.rooms.find((r) => r.id === "training-room")!;
    const bench = gym.placements.find((p) => p.objectId === "training-bench")!;
    const weights = gym.placements.find((p) => p.objectId === "weights")!;
    const benchBox = computePlacedWorldBounds(
      PILOT_OBJECT_DESCRIPTORS["training-bench"].normalizedBounds,
      bench.transform,
    );
    const weightsBox = computePlacedWorldBounds(
      PILOT_OBJECT_DESCRIPTORS.weights.normalizedBounds,
      weights.transform,
    );
    assert.equal(computeAabbOverlap(benchBox, weightsBox), null);
  });

  it("detects synthetic overlap in auditPilotVerticalSlice", () => {
    const overlapping = {
      ...experienceRegistry,
      rooms: experienceRegistry.rooms.map((r) =>
        r.id === "training-room"
          ? {
              ...r,
              placements: [
                r.placements[0],
                {
                  ...r.placements[1],
                  transform: {
                    ...r.placements[1].transform,
                    position: r.placements[0].transform.position,
                  },
                },
              ],
            }
          : r,
      ),
    };
    const audit = auditPilotVerticalSlice(
      overlapping,
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    assert.equal(audit.valid, false);
    const gymAudit = audit.chapters.find((c) => c.chapterId === "gym")!;
    assert.ok(gymAudit.overlaps.length > 0);
  });
});
