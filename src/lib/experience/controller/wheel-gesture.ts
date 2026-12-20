import type { NavigationDirection } from "../../../domain";
import type {
  WheelGestureAccumulator,
  WheelGestureConfig,
  WheelGestureInput,
} from "./types";

const DEFAULT_THRESHOLD_PX = 90;
const DEFAULT_IDLE_RESET_MS = 220;
const DEFAULT_LINE_HEIGHT_PX = 16;
const DEFAULT_PAGE_HEIGHT_PX = 600;

export function normalizeWheelDeltaY(
  deltaY: number,
  deltaMode: number,
  lineHeightPx = DEFAULT_LINE_HEIGHT_PX,
  pageHeightPx = DEFAULT_PAGE_HEIGHT_PX,
): number {
  if (!Number.isFinite(deltaY)) return 0;
  if (deltaMode === 1) return deltaY * lineHeightPx;
  if (deltaMode === 2) return deltaY * pageHeightPx;
  return deltaY;
}

export function createWheelGestureAccumulator(
  config: WheelGestureConfig = {},
): WheelGestureAccumulator {
  const thresholdPx = config.thresholdPx ?? DEFAULT_THRESHOLD_PX;
  const idleResetMs = config.idleResetMs ?? DEFAULT_IDLE_RESET_MS;
  const lineHeightPx = config.lineHeightPx ?? DEFAULT_LINE_HEIGHT_PX;
  const defaultPageHeightPx =
    config.defaultPageHeightPx ?? DEFAULT_PAGE_HEIGHT_PX;

  let accumulated = 0;
  let latchedSign: -1 | 0 | 1 = 0;
  let lastTimestamp: number | null = null;

  function reset(): void {
    accumulated = 0;
    latchedSign = 0;
    lastTimestamp = null;
  }

  function push(input: WheelGestureInput): NavigationDirection | null {
    if (
      !Number.isFinite(input.deltaX) ||
      !Number.isFinite(input.deltaY) ||
      !Number.isFinite(input.timestamp)
    ) {
      return null;
    }

    const pageHeight =
      input.pageHeight && Number.isFinite(input.pageHeight) && input.pageHeight > 0
        ? input.pageHeight
        : defaultPageHeightPx;

    const normY = normalizeWheelDeltaY(
      input.deltaY,
      input.deltaMode,
      lineHeightPx,
      pageHeight,
    );
    const normX = normalizeWheelDeltaY(
      input.deltaX,
      input.deltaMode,
      lineHeightPx,
      pageHeight,
    );

    if (normY === 0 || Math.abs(normX) > Math.abs(normY)) {
      return null;
    }

    if (lastTimestamp !== null) {
      const dt = input.timestamp - lastTimestamp;
      if (dt >= idleResetMs) {
        accumulated = 0;
        latchedSign = 0;
      }
    }
    if (lastTimestamp === null || input.timestamp >= lastTimestamp) {
      lastTimestamp = input.timestamp;
    }

    const sign: -1 | 1 = normY > 0 ? 1 : -1;

    if (latchedSign !== 0) {
      if (sign === latchedSign) {
        // Suppress inertial tail from the already-triggered gesture.
        return null;
      }
      // Deliberate opposite-direction gesture clears the latch and starts accumulating.
      latchedSign = 0;
      accumulated = normY;
    } else {
      if (accumulated !== 0 && Math.sign(accumulated) !== sign) {
        accumulated = normY;
      } else {
        accumulated += normY;
      }
    }

    if (accumulated >= thresholdPx) {
      latchedSign = 1;
      accumulated = 0;
      return "next";
    }
    if (accumulated <= -thresholdPx) {
      latchedSign = -1;
      accumulated = 0;
      return "previous";
    }

    return null;
  }

  return Object.freeze({
    push,
    reset,
  });
}
