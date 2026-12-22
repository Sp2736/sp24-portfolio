"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { experienceRegistry } from "@/data";
import type { ChapterId } from "@/domain";
import {
  PERMANENT_ROOM_SPEC,
  type BoundingBox3,
} from "@/lib/experience/renderer";
import {
  createTransitionLifecycle,
  evaluateTrack,
  isDescriptorCompatible,
  resolveTransitionTargets,
  type ObjectKey,
  type Pose,
  type SceneObjectTarget,
  type TransitionLifecycle,
  type TransitionState,
} from "@/lib/experience/renderer/transition";
import { AnimatedObjectInstance } from "./animated-object-instance";

export type ChapterTransitionIntent = Readonly<{
  chapterId: ChapterId;
  chapterRevision: number;
  direction: "forward" | "backward" | "none";
}>;

export type AnimatedRoomObjectsProps = {
  intent: ChapterTransitionIntent;
  interiorEnvelope: BoundingBox3;
};

type MembershipItem = Readonly<{
  key: ObjectKey;
  target: SceneObjectTarget;
}>;

const ROOM_VALIDATION_OPTIONS = {
  windowSpec: PERMANENT_ROOM_SPEC.window,
  rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
};

function applyPoseToGroup(group: THREE.Group, pose: Pose): void {
  group.position.set(pose.position[0], pose.position[1], pose.position[2]);
  group.rotation.set(pose.rotation[0], pose.rotation[1], pose.rotation[2], "XYZ");
  group.scale.set(pose.scale[0], pose.scale[1], pose.scale[2]);
  group.visible = pose.visible;
}

function buildMembershipFromState(state: TransitionState): readonly MembershipItem[] {
  return state.entries.map((entry) => ({
    key: entry.key,
    target: entry.target,
  }));
}

function membershipChanged(
  prev: readonly MembershipItem[],
  next: readonly MembershipItem[],
): boolean {
  if (prev.length !== next.length) return true;
  for (let i = 0; i < prev.length; i += 1) {
    if (prev[i].key !== next[i].key) return true;
    if (!isDescriptorCompatible(prev[i].target, next[i].target)) return true;
  }
  return false;
}

function resolveForChapter(
  chapterId: ChapterId,
  interiorEnvelope: BoundingBox3,
): readonly SceneObjectTarget[] {
  return resolveTransitionTargets(
    experienceRegistry,
    chapterId,
    interiorEnvelope,
    ROOM_VALIDATION_OPTIONS,
  ).targets;
}

function getMonotonicNowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : 0;
}

/**
 * Single attempt-local lifecycle coordinator and demand-mode R3F frame driver.
 * React state updates only on chapter intent membership changes or final
 * settlement — never per animation frame.
 */
export function AnimatedRoomObjects({
  intent,
  interiorEnvelope,
}: AnimatedRoomObjectsProps) {
  const invalidate = useThree((state) => state.invalidate);
  const lifecycleRef = useRef<TransitionLifecycle | null>(null);
  const groupsRef = useRef<Map<ObjectKey, THREE.Group>>(new Map());
  const wasActiveRef = useRef(false);

  const [membership, setMembership] = useState<readonly MembershipItem[]>(() => {
    const initialTargets = resolveForChapter(intent.chapterId, interiorEnvelope);
    return initialTargets.map((target) => ({ key: target.key, target }));
  });

  const syncMembership = useCallback((state: TransitionState) => {
    const next = buildMembershipFromState(state);
    setMembership((prev) => (membershipChanged(prev, next) ? next : prev));
  }, []);

  const applySampledPoses = useCallback(
    (lifecycle: TransitionLifecycle, nowMs: number) => {
      const state = lifecycle.getState();
      for (const track of state.entries) {
        const group = groupsRef.current.get(track.key);
        if (!group) continue;
        const sample = evaluateTrack(track, nowMs, lifecycle.getPolicy());
        applyPoseToGroup(group, sample.pose);
      }
    },
    [],
  );

  const registerGroup = useCallback((key: ObjectKey, group: THREE.Group | null) => {
    if (!group) {
      groupsRef.current.delete(key);
      return;
    }
    groupsRef.current.set(key, group);

    const lifecycle = lifecycleRef.current;
    if (!lifecycle) return;

    const state = lifecycle.getState();
    const track = state.entries.find((e) => e.key === key);
    if (!track) {
      group.visible = false;
      return;
    }
    // Apply exact current pose immediately on mount to avoid one-frame flash.
    const sample = evaluateTrack(
      track,
      state.lastSampledMs,
      lifecycle.getPolicy(),
    );
    applyPoseToGroup(group, sample.pose);
  }, []);

  // Initialize lifecycle once per renderer attempt & react to intent changes.
  useEffect(() => {
    const nowMs = getMonotonicNowMs();
    const resolvedTargets = resolveForChapter(intent.chapterId, interiorEnvelope);

    if (!lifecycleRef.current) {
      const lifecycle = createTransitionLifecycle(
        resolvedTargets,
        intent.chapterId,
        intent.chapterRevision,
        nowMs,
        {
          interiorEnvelope,
          ...ROOM_VALIDATION_OPTIONS,
        },
      );
      if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        const prefersReduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        if (prefersReduced) {
          lifecycle.setReducedMotion(true, nowMs);
        }
      }
      if (
        typeof document !== "undefined" &&
        document.visibilityState !== "visible"
      ) {
        lifecycle.setHidden(true, nowMs);
      }
      lifecycleRef.current = lifecycle;
      wasActiveRef.current = lifecycle.isActive();
      applySampledPoses(lifecycle, nowMs);
      syncMembership(lifecycle.getState());
      invalidate();
      return;
    }

    const lifecycle = lifecycleRef.current;
    const nextState = lifecycle.applyIntent(
      {
        chapterId: intent.chapterId,
        chapterRevision: intent.chapterRevision,
        targets: resolvedTargets,
        direction: intent.direction,
      },
      nowMs,
    );
    wasActiveRef.current = lifecycle.isActive();
    applySampledPoses(lifecycle, nextState.lastSampledMs);
    syncMembership(nextState);
    invalidate();
  }, [
    applySampledPoses,
    intent.chapterId,
    intent.chapterRevision,
    intent.direction,
    interiorEnvelope,
    invalidate,
    syncMembership,
  ]);

  // Dynamic prefers-reduced-motion & document visibility handling (client-only).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      const lifecycle = lifecycleRef.current;
      if (!lifecycle) return;
      const nowMs = getMonotonicNowMs();
      const nextState = lifecycle.setReducedMotion(event.matches, nowMs);
      wasActiveRef.current = lifecycle.isActive();
      applySampledPoses(lifecycle, nextState.lastSampledMs);
      syncMembership(nextState);
      invalidate();
    };

    const handleVisibilityChange = () => {
      const lifecycle = lifecycleRef.current;
      if (!lifecycle) return;
      const nowMs = getMonotonicNowMs();
      const isHidden = document.visibilityState !== "visible";
      const nextState = lifecycle.setHidden(isHidden, nowMs);
      wasActiveRef.current = lifecycle.isActive();
      applySampledPoses(lifecycle, nextState.lastSampledMs);
      syncMembership(nextState);
      if (!isHidden) {
        invalidate();
      }
    };

    mediaQuery?.addEventListener("change", handleMotionChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      mediaQuery?.removeEventListener("change", handleMotionChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [applySampledPoses, invalidate, syncMembership]);

  // Clear local attempt refs on unmount (Strict Mode & renderer retry safe).
  useEffect(() => {
    const groups = groupsRef.current;
    return () => {
      groups.clear();
      lifecycleRef.current = null;
      wasActiveRef.current = false;
    };
  }, []);

  // Single demand-mode frame driver: zero invalidation when idle.
  useFrame(() => {
    const lifecycle = lifecycleRef.current;
    if (!lifecycle) return;
    if (!lifecycle.isActive() && !wasActiveRef.current) return;

    const sampled = lifecycle.sample(getMonotonicNowMs());
    for (const entry of sampled.entries) {
      const group = groupsRef.current.get(entry.key);
      if (!group) continue;
      applyPoseToGroup(group, entry.pose);
    }

    if (sampled.active) {
      wasActiveRef.current = true;
      invalidate();
    } else {
      wasActiveRef.current = false;
      syncMembership(sampled.state);
    }
  });

  return (
    <>
      {membership.map((item) => (
        <AnimatedObjectInstance
          key={item.key}
          objectKey={item.key}
          target={item.target}
          registerGroup={registerGroup}
        />
      ))}
    </>
  );
}
