import type { RenderQuality, RenderQualityInput } from "./types";

const MAX_DESKTOP_DPR = 1.5;
const MAX_COMPACT_DPR = 1;
const COMPACT_WIDTH_BREAKPOINT = 640;

export function resolveRenderQuality(
  input: RenderQualityInput,
): RenderQuality {
  const rawDpr =
    Number.isFinite(input.devicePixelRatio) && input.devicePixelRatio > 0
      ? input.devicePixelRatio
      : 1;

  const width =
    Number.isFinite(input.width) && input.width > 0 ? input.width : 1024;

  const cap =
    width < COMPACT_WIDTH_BREAKPOINT ? MAX_COMPACT_DPR : MAX_DESKTOP_DPR;

  const clampedDpr = Math.min(Math.max(rawDpr, 1), cap);

  return Object.freeze({
    dpr: clampedDpr,
    antialias: true,
    shadows: false,
  });
}
