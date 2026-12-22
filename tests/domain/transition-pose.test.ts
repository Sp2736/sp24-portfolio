import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  buildRoomPhysicalLayout,
  PERMANENT_ROOM_SPEC,
} from "../../src/lib/experience/renderer";
import {
  DEFAULT_TRANSITION_POLICY,
  easeInCubic,
  easeOutCubic,
  evaluateTrack,
  interpolateAngle,
  isSafeDirectMove,
  makeScaledPose,
  resolveTransitionTargets,
  smoothstep,
  wrapAngleDelta,
} from "../../src/lib/experience/renderer/transition";

const LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
const OPTS = {
  windowSpec: PERMANENT_ROOM_SPEC.window,
  rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
};

describe("transition-pose", () => {
  it("clamps easing curves to exact [0, 1] monotonic finite values", () => {
    for (const fn of [easeInCubic, easeOutCubic, smoothstep]) {
      assert.equal(fn(-10), 0);
      assert.equal(fn(0), 0);
      assert.equal(fn(1), 1);
      assert.equal(fn(10), 1);
      assert.equal(fn(Number.NaN), 0);

      let prev = -1;
      for (let i = 0; i <= 20; i += 1) {
        const v = fn(i / 20);
        assert.ok(Number.isFinite(v));
        assert.ok(v >= prev);
        assert.ok(v >= 0 && v <= 1);
        prev = v;
      }
    }
  });

  it("multiplies non-unit canonical scale without mutating anchor or floor pivot", () => {
    const base = {
      position: [0.5, 0, -0.3] as const,
      rotation: [0, 0.4, 0] as const,
      scale: [2, 1.5, 0.8] as const,
      visible: true,
    };
    const scaled = makeScaledPose(base, 0.04, false);
    assert.deepEqual(scaled.position, [0.5, 0, -0.3]);
    assert.deepEqual(scaled.rotation, [0, 0.4, 0]);
    assert.ok(Math.abs(scaled.scale[0] - 0.08) < 1e-9);
    assert.ok(Math.abs(scaled.scale[1] - 0.06) < 1e-9);
    assert.ok(Math.abs(scaled.scale[2] - 0.032) < 1e-9);
    assert.equal(scaled.visible, false);
    assert.deepEqual(base.scale, [2, 1.5, 0.8]);
  });

  it("wraps rotation delta across ±PI via shortest path with exact endpoints", () => {
    const nearPosPi = Math.PI - 0.1;
    const nearNegPi = -Math.PI + 0.1;
    const delta = wrapAngleDelta(nearPosPi, nearNegPi);
    assert.ok(Math.abs(delta - 0.2) < 1e-9);

    assert.equal(interpolateAngle(nearPosPi, nearNegPi, 0), nearPosPi);
    assert.equal(interpolateAngle(nearPosPi, nearNegPi, 1), nearNegPi);
    const mid = interpolateAngle(nearPosPi, nearNegPi, 0.5);
    assert.ok(Math.abs(Math.abs(mid) - Math.PI) < 1e-9);
  });

  it("allows safe direct translation for whiteboard and rejects rotating+translating moves", () => {
    const college = resolveTransitionTargets(
      experienceRegistry,
      "college",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    const wb = college.targets.find((t) => t.key === "whiteboard");
    assert.ok(wb);

    const movedSafe = {
      position: [0.2, 0.9, -1.2] as const,
      rotation: [0, 0, 0] as const,
      scale: [1, 1, 1] as const,
      visible: true,
    };
    assert.equal(
      isSafeDirectMove(
        wb,
        wb.canonicalPose,
        movedSafe,
        LAYOUT.interiorEnvelope,
        DEFAULT_TRANSITION_POLICY,
        OPTS,
      ),
      true,
    );

    const movedRotating = {
      position: [0.2, 0.9, -1.2] as const,
      rotation: [0, Math.PI / 2, 0] as const,
      scale: [1, 1, 1] as const,
      visible: true,
    };
    assert.equal(
      isSafeDirectMove(
        wb,
        wb.canonicalPose,
        movedRotating,
        LAYOUT.interiorEnvelope,
        DEFAULT_TRANSITION_POLICY,
        OPTS,
      ),
      false,
    );

    const movedOut = {
      position: [4.0, 0.9, -1.2] as const,
      rotation: [0, 0, 0] as const,
      scale: [1, 1, 1] as const,
      visible: true,
    };
    assert.equal(
      isSafeDirectMove(
        wb,
        wb.canonicalPose,
        movedOut,
        LAYOUT.interiorEnvelope,
        DEFAULT_TRANSITION_POLICY,
        OPTS,
      ),
      false,
    );
  });

  it("evaluates two-phase-reposition with hidden handoff and exact final endpoint", () => {
    const college = resolveTransitionTargets(
      experienceRegistry,
      "college",
      LAYOUT.interiorEnvelope,
      OPTS,
    );
    const wb = college.targets.find((t) => t.key === "whiteboard");
    assert.ok(wb);

    const from = wb.canonicalPose;
    const to = {
      position: [0.5, 0.9, -1.2] as const,
      rotation: [0, Math.PI / 4, 0] as const,
      scale: [1, 1, 1] as const,
      visible: true,
    };
    const total =
      DEFAULT_TRANSITION_POLICY.exitDurationMs +
      DEFAULT_TRANSITION_POLICY.enterDurationMs;
    const splitRatio = DEFAULT_TRANSITION_POLICY.exitDurationMs / total;

    const track = {
      key: wb.key,
      phase: "moving" as const,
      strategy: "two-phase-reposition" as const,
      target: wb,
      from,
      to,
      startMs: 0,
      durationMs: total,
      splitRatio,
      revision: 2,
    };

    const retracting = evaluateTrack(track, 90);
    assert.equal(retracting.pose.visible, true);
    assert.equal(retracting.pose.position[0], from.position[0]);
    assert.ok(retracting.pose.scale[0] < 1);

    const handoff = evaluateTrack(track, DEFAULT_TRANSITION_POLICY.exitDurationMs);
    assert.equal(handoff.pose.visible, false);
    assert.equal(handoff.pose.position[0], to.position[0]);

    const expanding = evaluateTrack(track, DEFAULT_TRANSITION_POLICY.exitDurationMs + 100);
    assert.equal(expanding.pose.visible, true);
    assert.equal(expanding.pose.position[0], to.position[0]);
    assert.ok(expanding.pose.scale[0] < 1 && expanding.pose.scale[0] > 0.04);

    const done = evaluateTrack(track, total);
    assert.equal(done.done, true);
    assert.equal(done.phase, "steady");
    assert.deepEqual(done.pose, to);
  });
});
