import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createWheelGestureAccumulator,
  normalizeWheelDeltaY,
} from "../../src/lib/experience/controller";

describe("wheel-gesture", () => {
  it("normalizes pixel, line, and page deltaModes deterministically", () => {
    assert.equal(normalizeWheelDeltaY(45, 0), 45);
    assert.equal(normalizeWheelDeltaY(3, 1, 16), 48);
    assert.equal(normalizeWheelDeltaY(1, 2, 16, 600), 600);
    assert.equal(normalizeWheelDeltaY(Number.NaN, 0), 0);
  });

  it("accumulates small deltas and triggers once at threshold", () => {
    const acc = createWheelGestureAccumulator({ thresholdPx: 90, idleResetMs: 220 });
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 30, deltaMode: 0, timestamp: 100 }),
      null,
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 35, deltaMode: 0, timestamp: 120 }),
      null,
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 30, deltaMode: 0, timestamp: 140 }),
      "next",
    );
    // Inertial tail in same direction does not advance a second time
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 120, deltaMode: 0, timestamp: 160 }),
      null,
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 80, deltaMode: 0, timestamp: 180 }),
      null,
    );
  });

  it("resets after idle gap and allows subsequent gesture", () => {
    const acc = createWheelGestureAccumulator({ thresholdPx: 90, idleResetMs: 200 });
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 100, deltaMode: 0, timestamp: 100 }),
      "next",
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 100, deltaMode: 0, timestamp: 350 }),
      "next",
    );
  });

  it("supports negative deltas and deliberate direction reversal", () => {
    const acc = createWheelGestureAccumulator({ thresholdPx: 90, idleResetMs: 200 });
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 100, deltaMode: 0, timestamp: 100 }),
      "next",
    );
    // Deliberate opposite gesture overrides inertial latch
    assert.equal(
      acc.push({ deltaX: 0, deltaY: -100, deltaMode: 0, timestamp: 150 }),
      "previous",
    );
  });

  it("ignores horizontal, zero, and non-finite inputs and resets cleanly", () => {
    const acc = createWheelGestureAccumulator({ thresholdPx: 90, idleResetMs: 200 });
    assert.equal(
      acc.push({ deltaX: 120, deltaY: 20, deltaMode: 0, timestamp: 100 }),
      null,
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 0, deltaMode: 0, timestamp: 110 }),
      null,
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: Number.NaN, deltaMode: 0, timestamp: 120 }),
      null,
    );
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 50, deltaMode: 0, timestamp: 130 }),
      null,
    );
    acc.reset();
    // After reset, 50px again is below 90px threshold
    assert.equal(
      acc.push({ deltaX: 0, deltaY: 50, deltaMode: 0, timestamp: 140 }),
      null,
    );
  });
});
