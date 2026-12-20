import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import type { ChapterId } from "../../src/domain";
import { formatClock } from "../../src/lib/experience";
import { createTimeController } from "../../src/lib/experience/controller";

describe("TimeController", () => {
  it("initializes with canonical morning snapshot and stable identity", () => {
    const ctrl = createTimeController(experienceRegistry);
    const snap = ctrl.getSnapshot();
    const serverSnap = ctrl.getServerSnapshot();

    assert.deepEqual(snap, {
      minute: 360,
      chapterId: "morning",
      progress: 0,
      direction: "none",
      source: "initial",
      revision: 0,
      chapterRevision: 0,
      chapterChange: null,
    });
    assert.strictEqual(ctrl.getSnapshot(), snap);
    assert.deepEqual(serverSnap, snap);
  });

  it("maps every direct canonical chapter selection including closing at 1620", () => {
    const ctrl = createTimeController(experienceRegistry);
    for (const chapter of experienceRegistry.chapters) {
      if (chapter.id === "morning") continue;
      const ok = ctrl.selectChapter(chapter.id);
      assert.equal(ok, true);
      assert.equal(ctrl.getSnapshot().chapterId, chapter.id);
      assert.equal(ctrl.getSnapshot().minute, chapter.startMinute);
    }
    assert.equal(ctrl.getSnapshot().minute, 1620);
    assert.equal(ctrl.getSnapshot().progress, 1);
  });

  it("handles direct jumps without intermediate chapter queues", () => {
    const ctrl = createTimeController(experienceRegistry);
    const notifications: number[] = [];
    ctrl.subscribe(() => {
      notifications.push(ctrl.getSnapshot().chapterRevision);
    });

    const ok = ctrl.selectChapter("engineering", "chapter");
    assert.equal(ok, true);
    const snap = ctrl.getSnapshot();
    assert.equal(snap.revision, 1);
    assert.equal(snap.chapterRevision, 1);
    assert.equal(snap.direction, "forward");
    assert.equal(snap.source, "chapter");
    assert.deepEqual(snap.chapterChange, {
      revision: 1,
      fromChapterId: "morning",
      toChapterId: "engineering",
      fromMinute: 360,
      toMinute: 1380,
      direction: "forward",
      source: "chapter",
    });
    assert.deepEqual(notifications, [1]);

    assert.equal(ctrl.selectChapter("college", "chapter"), true);
    assert.equal(ctrl.getSnapshot().direction, "backward");
    assert.equal(ctrl.getSnapshot().chapterChange?.fromChapterId, "engineering");
    assert.equal(ctrl.getSnapshot().chapterChange?.toChapterId, "college");
  });

  it("handles midnight wrapping cleanly via setMinute", () => {
    const ctrl = createTimeController(experienceRegistry);
    assert.equal(ctrl.setMinute(1440, "scrub"), true);
    assert.equal(formatClock(ctrl.getSnapshot().minute), "00:00");
    assert.equal(ctrl.getSnapshot().chapterId, "engineering");

    assert.equal(ctrl.setMinute(1559, "scrub"), true);
    assert.equal(ctrl.getSnapshot().chapterId, "engineering");

    assert.equal(ctrl.setMinute(1560, "scrub"), true);
    assert.equal(ctrl.getSnapshot().chapterId, "creative");

    assert.equal(ctrl.setMinute(1620, "scrub"), true);
    assert.equal(ctrl.getSnapshot().chapterId, "closing");
  });

  it("updates revision without changing chapterRevision during same-chapter scrub", () => {
    const ctrl = createTimeController(experienceRegistry);
    ctrl.selectChapter("college"); // 540, rev 1, chapterRev 1
    const prevChange = ctrl.getSnapshot().chapterChange;

    assert.equal(ctrl.setMinute(560, "scrub"), true);
    const snap = ctrl.getSnapshot();
    assert.equal(snap.revision, 2);
    assert.equal(snap.chapterRevision, 1);
    assert.equal(snap.chapterId, "college");
    assert.strictEqual(snap.chapterChange, prevChange);

    // Reselecting current chapter from an in-between minute snaps to anchor without chapter crossing
    assert.equal(ctrl.selectChapter("college", "chapter"), true);
    assert.equal(ctrl.getSnapshot().minute, 540);
    assert.equal(ctrl.getSnapshot().revision, 3);
    assert.equal(ctrl.getSnapshot().chapterRevision, 1);
  });

  it("handles setProgress endpoints, clamping, and round-trip", () => {
    const ctrl = createTimeController(experienceRegistry);
    assert.equal(ctrl.setProgress(1, "scrub"), true);
    assert.equal(ctrl.getSnapshot().minute, 1620);
    assert.equal(ctrl.getSnapshot().chapterId, "closing");

    assert.equal(ctrl.setProgress(0, "scrub"), true);
    assert.equal(ctrl.getSnapshot().minute, 360);
    assert.equal(ctrl.getSnapshot().chapterId, "morning");

    assert.equal(ctrl.setProgress(-5, "scrub"), false); // already at 360
    assert.equal(ctrl.setProgress(5, "scrub"), true);
    assert.equal(ctrl.getSnapshot().minute, 1620);

    assert.equal(ctrl.setProgress(0.5, "scrub"), true);
    assert.equal(ctrl.getSnapshot().minute, 990);
  });

  it("rejects invalid inputs without changing state or notifying listeners", () => {
    const ctrl = createTimeController(experienceRegistry);
    let calls = 0;
    ctrl.subscribe(() => {
      calls += 1;
    });
    const before = ctrl.getSnapshot();

    assert.equal(ctrl.selectChapter("not-a-chapter" as ChapterId), false);
    assert.equal(ctrl.setMinute(Number.NaN), false);
    assert.equal(ctrl.setMinute(Number.POSITIVE_INFINITY), false);
    assert.equal(ctrl.setProgress(Number.NaN), false);
    assert.equal(ctrl.setProgress(Number.NEGATIVE_INFINITY), false);

    assert.strictEqual(ctrl.getSnapshot(), before);
    assert.equal(calls, 0);
  });

  it("respects previous/next bounds and anchor semantics", () => {
    const ctrl = createTimeController(experienceRegistry);
    let calls = 0;
    ctrl.subscribe(() => {
      calls += 1;
    });

    assert.equal(ctrl.previous(), false);
    assert.equal(calls, 0);

    ctrl.setMinute(580, "scrub"); // inside college (540..659)
    assert.equal(ctrl.previous(), true);
    assert.equal(ctrl.getSnapshot().chapterId, "commute");
    assert.equal(ctrl.getSnapshot().minute, 420);

    ctrl.selectChapter("creative");
    assert.equal(ctrl.next(), true);
    assert.equal(ctrl.getSnapshot().chapterId, "closing");
    assert.equal(ctrl.getSnapshot().minute, 1620);

    const revBefore = ctrl.getSnapshot().revision;
    assert.equal(ctrl.next(), false);
    assert.equal(ctrl.getSnapshot().revision, revBefore);

    assert.equal(ctrl.previous(), true);
    assert.equal(ctrl.getSnapshot().chapterId, "creative");
    assert.equal(ctrl.getSnapshot().minute, 1560);
  });

  it("supports rapid mixed commands, idempotent unsubscribe, and isolated instances", () => {
    const a = createTimeController(experienceRegistry);
    const b = createTimeController(experienceRegistry);

    let notifiedA = 0;
    const unsubA = a.subscribe(() => {
      notifiedA += 1;
    });

    a.selectChapter("laboratory", "chapter");
    a.setMinute(990, "scrub");
    a.next("wheel");
    a.previous("previous");
    assert.equal(a.getSnapshot().chapterId, "library");
    assert.equal(a.getSnapshot().minute, 960);
    assert.equal(a.getSnapshot().source, "previous");
    assert.equal(notifiedA, 4);

    unsubA();
    unsubA(); // idempotent
    a.selectChapter("gym");
    assert.equal(notifiedA, 4);

    // Instance b remains untouched
    assert.equal(b.getSnapshot().chapterId, "morning");
    assert.equal(b.getSnapshot().revision, 0);
  });

  it("handles listener unsubscribe during notification cleanly", () => {
    const ctrl = createTimeController(experienceRegistry);
    let secondCalls = 0;
    let unsubSecond: () => void = () => {};

    ctrl.subscribe(() => {
      unsubSecond();
    });
    unsubSecond = ctrl.subscribe(() => {
      secondCalls += 1;
    });

    ctrl.next();
    assert.equal(secondCalls, 0);
  });
});
