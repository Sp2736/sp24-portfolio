import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import { getContentForChapter } from "../../src/lib/experience";
import { createTimeController } from "../../src/lib/experience/controller";
import {
  COMMUTE_PROFILE_TIMING,
  COMMUTE_ROUTE_CONTEXT,
  interpolateDeckDimensions,
  isCommuteChapterId,
  PROFILE_DIMENSIONS,
} from "../../src/lib/experience/renderer/room";

describe("profile-transition and commute narrative sync", () => {
  it("interpolates deck dimensions smoothly between bedroom, commute, and standard profiles", () => {
    const start = interpolateDeckDimensions("bedroom", "commute", 0);
    const mid = interpolateDeckDimensions("bedroom", "commute", 0.5);
    const end = interpolateDeckDimensions("bedroom", "commute", 1);

    assert.deepEqual(start, PROFILE_DIMENSIONS.bedroom);
    assert.deepEqual(end, PROFILE_DIMENSIONS.commute);
    assert.ok(mid.widthX > start.widthX && mid.widthX < end.widthX);
    assert.ok(mid.depthZ < start.depthZ && mid.depthZ > end.depthZ);
    assert.ok(COMMUTE_PROFILE_TIMING.populateEndMs <= COMMUTE_PROFILE_TIMING.totalMaxMs);
  });

  it("syncs TimeController and privacy-safe Vadodara -> CHARUSAT commute context", () => {
    const controller = createTimeController(experienceRegistry, "morning");
    assert.equal(controller.selectChapter("commute"), true);
    const snap = controller.getSnapshot();
    assert.equal(isCommuteChapterId(snap.chapterId), true);

    const content = getContentForChapter(experienceRegistry, "commute");
    assert.ok(content.some((c) => c.summary?.includes(COMMUTE_ROUTE_CONTEXT.origin)));
    assert.ok(content.some((c) => c.summary?.includes(COMMUTE_ROUTE_CONTEXT.destination)));
    assert.ok(content.some((c) => c.availability === "pending"));
  });
});
