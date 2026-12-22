import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { LightingPreset } from "../../src/domain";
import { resolveRoomLightingPreset } from "../../src/lib/experience/renderer";

describe("room-lighting presets", () => {
  it("resolves all four canonical lighting presets deterministically", () => {
    const presets: readonly LightingPreset[] = [
      "morning",
      "day",
      "evening",
      "night",
    ];
    for (const preset of presets) {
      const resolved = resolveRoomLightingPreset(preset);
      assert.equal(resolved.preset, preset);
      assert.ok(resolved.ambientIntensity >= 0 && Number.isFinite(resolved.ambientIntensity));
      assert.ok(resolved.keyIntensity >= 0 && Number.isFinite(resolved.keyIntensity));
      assert.ok(resolved.background.startsWith("#"));
      assert.ok(resolved.glazingColor.startsWith("#"));
    }

    const day = resolveRoomLightingPreset("day");
    const night = resolveRoomLightingPreset("night");
    assert.notEqual(day.background, night.background);
    assert.notEqual(day.glazingColor, night.glazingColor);
    assert.ok(day.keyIntensity > night.keyIntensity);
  });

  it("falls back cleanly on unknown preset values", () => {
    const fallback = resolveRoomLightingPreset("unknown");
    assert.equal(fallback.preset, "morning");
  });
});
