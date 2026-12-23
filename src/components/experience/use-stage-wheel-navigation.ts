"use client";

import { useEffect, useState, type RefObject } from "react";
import type { ExperienceRegistry } from "@/domain";
import { getAdjacentChapter } from "@/lib/experience";
import {
  createWheelGestureAccumulator,
  normalizeWheelDeltaY,
  type TimeController,
} from "@/lib/experience/controller";

const DESKTOP_WHEEL_MEDIA =
  "(min-width: 1024px) and (min-height: 600px) and (pointer: fine)";

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, button, a, [contenteditable="true"]',
    ),
  );
}

export function useStageWheelNavigation({
  stageRef,
  controller,
  registry,
}: {
  stageRef: RefObject<HTMLElement | null>;
  controller: TimeController;
  registry: ExperienceRegistry;
}): boolean {
  const [isEligible, setIsEligible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }

    const media = window.matchMedia(DESKTOP_WHEEL_MEDIA);
    const sync = () => setIsEligible(media.matches);
    sync();

    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const element = stageRef.current;
    if (!isEligible || !element) {
      return;
    }

    const accumulator = createWheelGestureAccumulator();

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
        return;
      }
      if (isInteractiveTarget(event.target)) {
        return;
      }

      const normY = normalizeWheelDeltaY(
        event.deltaY,
        event.deltaMode,
        16,
        element.clientHeight || 600,
      );
      const normX = normalizeWheelDeltaY(
        event.deltaX,
        event.deltaMode,
        16,
        element.clientHeight || 600,
      );

      if (normY === 0 || Math.abs(normX) > Math.abs(normY)) {
        return;
      }

      const snapshot = controller.getSnapshot();
      const intendedDirection = normY > 0 ? "next" : "previous";
      let target = getAdjacentChapter(
        registry,
        snapshot.chapterId,
        intendedDirection,
      );
      // Skip Memories on stage wheel because Memories lives outside the daily routine.
      if (target?.id === "memories") {
        target = getAdjacentChapter(registry, target.id, intendedDirection);
      }

      if (!target) {
        return;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      const triggered = accumulator.push({
        deltaX: event.deltaX,
        deltaY: event.deltaY,
        deltaMode: event.deltaMode,
        timestamp: event.timeStamp,
        pageHeight: element.clientHeight || 600,
      });

      if (triggered === "next" || triggered === "previous") {
        controller.selectChapter(target.id, "wheel");
      }
    };

    const handlePointerLeave = () => {
      accumulator.reset();
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    element.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      accumulator.reset();
      element.removeEventListener("wheel", handleWheel);
      element.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [controller, isEligible, registry, stageRef]);

  return isEligible;
}
