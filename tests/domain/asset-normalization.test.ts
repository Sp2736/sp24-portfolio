import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeFloorNormalization,
  rotatePointEulerXYZ,
  transformAabbBounds,
} from "../../src/lib/experience/renderer/assets";

describe("asset normalization", () => {
  it("normalizes non-centered raw bounds to bottom-center Y=0 with uniform scale", () => {
    const raw = { min: [2, 1, -4] as const, max: [4, 5, -2] as const };
    const result = computeFloorNormalization(raw, [0, 0, 0], 0.5);

    assert.ok(Math.abs(result.normalizedBounds.min[1]) < 1e-9);
    assert.ok(Math.abs(result.dimensions[0] - 1) < 1e-9);
    assert.ok(Math.abs(result.dimensions[1] - 2) < 1e-9);
    assert.ok(Math.abs(result.dimensions[2] - 1) < 1e-9);
    assert.ok(
      Math.abs(
        result.normalizedBounds.min[0] + result.normalizedBounds.max[0],
      ) < 1e-9,
    );
    assert.ok(
      Math.abs(
        result.normalizedBounds.min[2] + result.normalizedBounds.max[2],
      ) < 1e-9,
    );
  });

  it("applies 90-degree Y pre-rotation and computes conservative 8-corner AABB", () => {
    const raw = { min: [-1, 0, -0.5] as const, max: [1, 1, 0.5] as const };
    const rotated = computeFloorNormalization(raw, [0, Math.PI / 2, 0], 1);

    assert.ok(Math.abs(rotated.dimensions[0] - 1.0) < 1e-6);
    assert.ok(Math.abs(rotated.dimensions[1] - 1.0) < 1e-6);
    assert.ok(Math.abs(rotated.dimensions[2] - 2.0) < 1e-6);

    const p = rotatePointEulerXYZ([1, 0, 0], [0, Math.PI / 2, 0]);
    assert.ok(Math.abs(p[0]) < 1e-6);
    assert.ok(Math.abs(p[2] + 1) < 1e-6);
  });

  it("rejects zero, negative, non-finite scale and degenerate bounds", () => {
    const raw = { min: [0, 0, 0] as const, max: [1, 1, 1] as const };
    assert.throws(() => computeFloorNormalization(raw, [0, 0, 0], 0), RangeError);
    assert.throws(() => computeFloorNormalization(raw, [0, 0, 0], -1), RangeError);
    assert.throws(
      () => computeFloorNormalization(raw, [0, 0, 0], Number.NaN),
      RangeError,
    );
    assert.throws(
      () =>
        transformAabbBounds(
          { min: [1, 0, 0], max: [1, 1, 1] },
          [1, 1, 1],
          [0, 0, 0],
          [0, 0, 0],
        ),
      RangeError,
    );
  });
});
