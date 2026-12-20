import type { FitInput, FitResult } from "./types";

export const CALIBRATION_CAMERA_SPEC = Object.freeze({
  position: [8, 8, 8] as const,
  target: [0, 0.35, 0] as const,
  near: 0.1,
  far: 60,
  projectedWidth: 5.4,
  projectedHeight: 3.8,
  paddingFactor: 1.15,
});

export function resolveOrthographicFit(input: FitInput): FitResult | null {
  const {
    projectedWidth,
    projectedHeight,
    viewportWidth,
    viewportHeight,
    paddingFactor,
  } = input;

  if (
    !Number.isFinite(projectedWidth) ||
    !Number.isFinite(projectedHeight) ||
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    !Number.isFinite(paddingFactor)
  ) {
    return null;
  }

  if (
    projectedWidth <= 0 ||
    projectedHeight <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0 ||
    paddingFactor < 1
  ) {
    return null;
  }

  const aspect = viewportWidth / viewportHeight;
  const viewHeight =
    Math.max(projectedHeight, projectedWidth / aspect) * paddingFactor;
  const viewWidth = viewHeight * aspect;

  if (!Number.isFinite(viewWidth) || !Number.isFinite(viewHeight)) {
    return null;
  }

  return Object.freeze({
    viewWidth,
    viewHeight,
    aspect,
  });
}
