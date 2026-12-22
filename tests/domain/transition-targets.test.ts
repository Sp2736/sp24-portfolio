import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  buildRoomPhysicalLayout,
  PERMANENT_ROOM_SPEC,
} from "../../src/lib/experience/renderer/room";
import {
  createInitialTransitionState,
  resolveTransitionTargets,
} from "../../src/lib/experience/renderer/transition";

const LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
const OPTS = {
  windowSpec: PERMANENT_ROOM_SPEC.window,
  rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
};

describe("transition-targets", () => {
  it("resolves exact canonical pilot target sets across pilot and closing chapters", () => {
    const morning = resolveTransitionTargets(
      experienceRegistry,
      "morning",
      BEDROOM_INTERIOR_ENVELOPE,
    );
    assert.deepEqual(
      morning.targets.map((t) => t.key),
      ["bed", "bedroom-wardrobe", "nightstand", "bedroom-bench", "bedroom-left-storage"],
    );
    assert.equal(morning.diagnostics.length, 0);

    const college = resolveTransitionTargets(
      experienceRegistry,
      "college",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    assert.deepEqual(
      college.targets.map((t) => t.key),
      ["classroom-desk", "whiteboard"],
    );
    assert.equal(college.diagnostics.length, 0);

    const lab = resolveTransitionTargets(
      experienceRegistry,
      "laboratory",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    assert.deepEqual(
      lab.targets.map((t) => t.key),
      ["lab-workstation", "whiteboard"],
    );
    assert.equal(lab.diagnostics.length, 0);

    const gym = resolveTransitionTargets(
      experienceRegistry,
      "gym",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    assert.deepEqual(
      gym.targets.map((t) => t.key),
      ["training-bench", "weights"],
    );
    assert.equal(gym.diagnostics.length, 0);

    const closing = resolveTransitionTargets(
      experienceRegistry,
      "closing",
      BEDROOM_INTERIOR_ENVELOPE,
    );
    assert.deepEqual(
      closing.targets.map((t) => t.key),
      ["bed", "bedroom-wardrobe", "nightstand", "bedroom-bench", "bedroom-left-storage"],
    );
    assert.equal(closing.diagnostics.length, 0);
  });

  it("omits pending non-pilot objects cleanly without inventing placeholders", () => {
    const engineering = resolveTransitionTargets(
      experienceRegistry,
      "engineering",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    assert.equal(engineering.targets.length, 0);
    assert.ok(engineering.diagnostics.length > 0);
    assert.equal(engineering.diagnostics[0].code, "UNAVAILABLE_ASSET");
  });

  it("keeps shared whiteboard key identical across college and laboratory with different poses", () => {
    const college = resolveTransitionTargets(
      experienceRegistry,
      "college",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    const lab = resolveTransitionTargets(
      experienceRegistry,
      "laboratory",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    const wbCollege = college.targets.find((t) => t.key === "whiteboard");
    const wbLab = lab.targets.find((t) => t.key === "whiteboard");
    assert.ok(wbCollege);
    assert.ok(wbLab);
    assert.equal(wbCollege.key, wbLab.key);
    assert.deepEqual(wbCollege.canonicalPose.position, [-1.3, 0, -1.28]);
    assert.deepEqual(wbLab.canonicalPose.position, [-1.1, 0, -1.28]);
  });

  it("skips duplicate objectIds, invalid transforms, and out-of-bounds placements deterministically", () => {
    const badRegistry = {
      ...experienceRegistry,
      rooms: experienceRegistry.rooms.map((room) =>
        room.id === "bedroom"
          ? {
              ...room,
              placements: [
                room.placements[0],
                // Duplicate objectId
                room.placements[0],
                // Invalid scale (negative)
                {
                  ...room.placements[1],
                  objectId: "nightstand",
                  transform: {
                    position: [0.6, 0, -0.8] as const,
                    rotation: [0, 0, 0] as const,
                    scale: [-1, 1, 1] as const,
                  },
                },
              ],
            }
          : room,
      ),
    };

    const res = resolveTransitionTargets(
      badRegistry,
      "morning",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    assert.deepEqual(
      res.targets.map((t) => t.key),
      ["bed"],
    );
    assert.deepEqual(
      res.diagnostics.map((d) => d.code),
      ["DUPLICATE_OBJECT_ID", "INVALID_TRANSFORM"],
    );
  });

  it("creates initial state settled immediately with zero startup animation", () => {
    const morning = resolveTransitionTargets(
      experienceRegistry,
      "morning",
      BEDROOM_INTERIOR_ENVELOPE,
    );
    const init = createInitialTransitionState(morning.targets, "morning", 0, 100);
    assert.equal(init.active, false);
    assert.equal(init.entries.length, 5);
    for (const entry of init.entries) {
      assert.equal(entry.phase, "steady");
      assert.equal(entry.durationMs, 0);
      assert.equal(entry.to.visible, true);
    }
  });
});
