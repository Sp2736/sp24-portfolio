import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  getChapterById,
  getContentForChapter,
  getRoomById,
} from "../../src/lib/experience";
import { createTimeController } from "../../src/lib/experience/controller";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  buildRoomPhysicalLayout,
  isBedroomChapterId,
  PERMANENT_ROOM_SPEC,
} from "../../src/lib/experience/renderer/room";
import {
  createTransitionLifecycle,
  resolveTransitionTargets,
} from "../../src/lib/experience/renderer/transition";

const LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
const OPTS = {
  windowSpec: PERMANENT_ROOM_SPEC.window,
  rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
};

function targetsFor(chapterId: Parameters<typeof resolveTransitionTargets>[1]) {
  return resolveTransitionTargets(
    experienceRegistry,
    chapterId,
    isBedroomChapterId(chapterId)
      ? BEDROOM_INTERIOR_ENVELOPE
      : LAYOUT.interiorEnvelope,
    isBedroomChapterId(chapterId) ? {} : OPTS,
  ).targets;
}

describe("pilot-vertical-slice", () => {
  it("keeps TimeController, content, room, lighting, and animated targets synchronized across the day", () => {
    const controller = createTimeController(experienceRegistry, "morning");
    const initSnap = controller.getSnapshot();
    const lifecycle = createTransitionLifecycle(
      targetsFor(initSnap.chapterId),
      initSnap.chapterId,
      initSnap.chapterRevision,
      0,
      { interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    const route = [
      { id: "college", lighting: "day", keys: ["classroom-desk", "whiteboard"] },
      { id: "laboratory", lighting: "day", keys: ["lab-workstation", "whiteboard"] },
      { id: "gym", lighting: "evening", keys: ["training-bench", "weights"] },
      { id: "closing", lighting: "night", keys: ["bed", "bedroom-wardrobe", "nightstand", "bedroom-bench", "bedroom-left-storage"] },
      { id: "morning", lighting: "morning", keys: ["bed", "bedroom-wardrobe", "nightstand", "bedroom-bench", "bedroom-left-storage"] },
    ] as const;

    let clock = 100;
    for (const stop of route) {
      assert.equal(controller.selectChapter(stop.id), true);
      const snap = controller.getSnapshot();
      assert.equal(snap.chapterId, stop.id);

      // Immediate synchronous content/room/lighting sync
      const chapter = getChapterById(experienceRegistry, snap.chapterId)!;
      const room = getRoomById(experienceRegistry, chapter.roomId)!;
      const content = getContentForChapter(experienceRegistry, snap.chapterId);
      assert.equal(room.environment.lighting, stop.lighting);
      assert.ok(content.length > 0, `${stop.id} must resolve canonical content`);

      lifecycle.applyIntent(
        {
          chapterId: snap.chapterId,
          chapterRevision: snap.chapterRevision,
          targets: targetsFor(snap.chapterId),
          direction: snap.chapterChange?.direction ?? "none",
        },
        clock,
      );

      clock += 600;
      const settled = lifecycle.sample(clock);
      assert.equal(settled.active, false);
      assert.deepEqual(
        settled.state.entries.map((e) => e.key).sort(),
        [...stop.keys].sort(),
      );
    }

    // Closing endpoint check (03:00 === minute 1620)
    controller.selectChapter("closing");
    assert.equal(controller.getSnapshot().minute, 1620);
  });

  it("handles same-chapter minute scrub without bumping chapterRevision or restarting motion", () => {
    const controller = createTimeController(experienceRegistry, "morning");
    const before = controller.getSnapshot();
    const lifecycle = createTransitionLifecycle(
      targetsFor("morning"),
      before.chapterId,
      before.chapterRevision,
      0,
      { interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    // Scrub within morning [360, 420)
    controller.setMinute(390);
    const after = controller.getSnapshot();
    assert.equal(after.chapterId, "morning");
    assert.equal(after.minute, 390);
    assert.equal(after.chapterRevision, before.chapterRevision);
    assert.equal(lifecycle.isActive(), false);
  });

  it("resolves pending engineering chapter to honest empty room while retaining HTML content", () => {
    const controller = createTimeController(experienceRegistry, "gym");
    const lifecycle = createTransitionLifecycle(
      targetsFor("gym"),
      "gym",
      0,
      0,
      { interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    controller.selectChapter("engineering");
    const snap = controller.getSnapshot();
    const content = getContentForChapter(experienceRegistry, snap.chapterId);
    assert.ok(content.some((c) => c.id === "engineering-github"));

    lifecycle.applyIntent(
      {
        chapterId: snap.chapterId,
        chapterRevision: snap.chapterRevision,
        targets: targetsFor(snap.chapterId),
      },
      100,
    );
    const settled = lifecycle.sample(500);
    assert.equal(settled.active, false);
    assert.equal(settled.state.entries.length, 0);
  });

  it("keeps freestanding whiteboard grounded at Y=0 during academic reverse continuity", () => {
    const controller = createTimeController(experienceRegistry, "laboratory");
    const lifecycle = createTransitionLifecycle(
      targetsFor("laboratory"),
      "laboratory",
      0,
      0,
      { interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    controller.selectChapter("college");
    const snap = controller.getSnapshot();
    lifecycle.applyIntent(
      {
        chapterId: snap.chapterId,
        chapterRevision: snap.chapterRevision,
        targets: targetsFor(snap.chapterId),
      },
      100,
    );

    const mid = lifecycle.sample(260);
    const wbMid = mid.entries.find((e) => e.key === "whiteboard");
    assert.ok(wbMid);
    assert.equal(wbMid.pose.position[1], 0);
    assert.ok(wbMid.pose.position[0] < -1.1 && wbMid.pose.position[0] > -1.3);

    const end = lifecycle.sample(600);
    assert.deepEqual(
      end.entries.find((e) => e.key === "whiteboard")?.pose.position,
      [-1.3, 0, -1.28],
    );
  });
});
