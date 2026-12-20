"use client";

import { useState, useSyncExternalStore } from "react";
import type { ExperienceRegistry } from "@/domain";
import {
  createTimeController,
  type TimeController,
  type TimeSnapshot,
} from "@/lib/experience/controller";

export function useExperienceController(registry: ExperienceRegistry): {
  controller: TimeController;
  snapshot: TimeSnapshot;
} {
  const [controller] = useState<TimeController>(() =>
    createTimeController(registry),
  );

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getServerSnapshot,
  );

  return { controller, snapshot };
}
