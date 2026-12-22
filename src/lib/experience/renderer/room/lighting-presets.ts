import type { LightingPreset } from "../../../../domain";
import type { RoomLightingConfig } from "./types";

const ROOM_LIGHTING_PRESETS: Record<LightingPreset, RoomLightingConfig> = {
  morning: Object.freeze({
    preset: "morning",
    background: "#F2F0EB",
    glazingColor: "#E8D5BA",
    ambientColor: "#FFF8EE",
    ambientIntensity: 0.45,
    hemisphereSky: "#FFF6E8",
    hemisphereGround: "#CFC8BC",
    hemisphereIntensity: 0.55,
    keyColor: "#FFEED6",
    keyIntensity: 1.05,
    keyPosition: [7, 10, 6] as const,
    fillColor: "#DCE4EA",
    fillIntensity: 0.3,
    fillPosition: [-6, 5, 6] as const,
  }),
  day: Object.freeze({
    preset: "day",
    background: "#F2F0EB",
    glazingColor: "#CFDDE3",
    ambientColor: "#FFFFFF",
    ambientIntensity: 0.5,
    hemisphereSky: "#F9FBFC",
    hemisphereGround: "#D2CEC4",
    hemisphereIntensity: 0.6,
    keyColor: "#FFFFFF",
    keyIntensity: 1.15,
    keyPosition: [8, 11, 7] as const,
    fillColor: "#E7ECEE",
    fillIntensity: 0.35,
    fillPosition: [-6, 6, 5] as const,
  }),
  evening: Object.freeze({
    preset: "evening",
    background: "#ECE7DF",
    glazingColor: "#D6B79E",
    ambientColor: "#FFF0E0",
    ambientIntensity: 0.4,
    hemisphereSky: "#F4DEC8",
    hemisphereGround: "#BFB6AA",
    hemisphereIntensity: 0.48,
    keyColor: "#FFD7B0",
    keyIntensity: 0.92,
    keyPosition: [6, 7, 7] as const,
    fillColor: "#C5CDD6",
    fillIntensity: 0.28,
    fillPosition: [-5, 4, 6] as const,
  }),
  night: Object.freeze({
    preset: "night",
    background: "#E2DFD7",
    glazingColor: "#8A99AC",
    ambientColor: "#E4EAF2",
    ambientIntensity: 0.36,
    hemisphereSky: "#CFD8E4",
    hemisphereGround: "#A9A59D",
    hemisphereIntensity: 0.42,
    keyColor: "#FCECD2",
    keyIntensity: 0.72,
    keyPosition: [5, 8, 6] as const,
    fillColor: "#9FB0C4",
    fillIntensity: 0.32,
    fillPosition: [-6, 5, 5] as const,
  }),
};

export function resolveRoomLightingPreset(
  preset: LightingPreset | string | undefined,
): RoomLightingConfig {
  if (
    preset === "morning" ||
    preset === "day" ||
    preset === "evening" ||
    preset === "night"
  ) {
    return ROOM_LIGHTING_PRESETS[preset];
  }
  return ROOM_LIGHTING_PRESETS.morning;
}
