import type { RoomShellSpec } from "./types";

export const PERMANENT_ROOM_SPEC: RoomShellSpec = Object.freeze({
  interiorWidth: 5.2,
  interiorDepth: 4.0,
  wallHeight: 2.75,
  wallThickness: 0.18,
  baseThickness: 0.22,
  floorFinishThickness: 0.04,
  plinthLip: 0.06,
  skirtingHeight: 0.075,
  skirtingThickness: 0.02,
  plankCount: 8,
  plankSeamWidth: 0.008,
  window: Object.freeze({
    centerX: 0.75,
    width: 1.65,
    height: 1.45,
    sillHeight: 0.9,
    frameWidth: 0.05,
    sillDepth: 0.22,
    sillThickness: 0.03,
  }),
});

export const ROOM_CAMERA_SPEC = Object.freeze({
  position: [9.0, 8.35, 9.0] as const,
  target: [0, 0.95, 0] as const,
  paddingFactor: 1.16,
  nearMargin: 2,
  farMargin: 4,
});
