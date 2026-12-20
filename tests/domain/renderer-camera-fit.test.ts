import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveOrthographicFit } from "../../src/lib/experience/renderer";

describe("renderer camera-fit", () => {
  it("fits square, wide, and portrait viewports conservatively with padding", () => {
    const square = resolveOrthographicFit({
      projectedWidth: 5,
      projectedHeight: 4,
      viewportWidth: 600,
      viewportHeight: 600,
      paddingFactor: 1.15,
    });
    assert.ok(square);
    assert.ok(square.viewWidth >= 5 * 1.15 - 1e-9);
    assert.ok(square.viewHeight >= 4 * 1.15 - 1e-9);

    const wide = resolveOrthographicFit({
      projectedWidth: 5,
      projectedHeight: 4,
      viewportWidth: 1600,
      viewportHeight: 800,
      paddingFactor: 1.2,
    });
    assert.ok(wide);
    assert.ok(Math.abs(wide.viewHeight - 4 * 1.2) < 1e-9);
    assert.ok(wide.viewWidth >= 5 * 1.2);

    const portrait = resolveOrthographicFit({
      projectedWidth: 5,
      projectedHeight: 4,
      viewportWidth: 320,
      viewportHeight: 640,
      paddingFactor: 1.1,
    });
    assert.ok(portrait);
    assert.ok(Math.abs(portrait.viewWidth - 5 * 1.1) < 1e-9);
    assert.ok(portrait.viewHeight >= 4 * 1.1);
  });

  it("rejects zero, negative, non-finite, and padding < 1 inputs safely", () => {
    assert.equal(
      resolveOrthographicFit({
        projectedWidth: 5,
        projectedHeight: 4,
        viewportWidth: 0,
        viewportHeight: 600,
        paddingFactor: 1.1,
      }),
      null,
    );
    assert.equal(
      resolveOrthographicFit({
        projectedWidth: 5,
        projectedHeight: 4,
        viewportWidth: 600,
        viewportHeight: -10,
        paddingFactor: 1.1,
      }),
      null,
    );
    assert.equal(
      resolveOrthographicFit({
        projectedWidth: 5,
        projectedHeight: 4,
        viewportWidth: Number.NaN,
        viewportHeight: 600,
        paddingFactor: 1.1,
      }),
      null,
    );
    assert.equal(
      resolveOrthographicFit({
        projectedWidth: 5,
        projectedHeight: 4,
        viewportWidth: 600,
        viewportHeight: 600,
        paddingFactor: 0.9,
      }),
      null,
    );
  });

  it("produces finite positive frustum on extreme narrow/wide finite viewports", () => {
    const extremeWide = resolveOrthographicFit({
      projectedWidth: 5.4,
      projectedHeight: 3.8,
      viewportWidth: 3200,
      viewportHeight: 200,
      paddingFactor: 1.15,
    });
    assert.ok(extremeWide && Number.isFinite(extremeWide.viewWidth));
    assert.ok(extremeWide.viewWidth > 0 && extremeWide.viewHeight > 0);
  });
});
