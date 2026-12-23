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
  BEDROOM_INTERIOR_ENVELOPE,
  isBedroomChapterId,
} from "@/lib/experience/renderer/room/bedroom-profile";
import {
  isCommuteChapterId,
} from "@/lib/experience/renderer/room/commute-profile";
import {
  isClassroomChapterId,
} from "@/lib/experience/renderer/room/classroom-profile";
import {
  isGymChapterId,
} from "@/lib/experience/renderer/room/gym-profile";
import {
  isLaboratoryChapterId,
} from "@/lib/experience/renderer/room/laboratory-profile";
import {
  isLibraryChapterId,
} from "@/lib/experience/renderer/room/library-profile";
import {
  isWorkspaceChapterId,
} from "@/lib/experience/renderer/room/workspace-profile";
import { isCommuteAmbientActive } from "@/lib/experience/renderer/assets/commute-ambient";
import { isClassroomAmbientActive } from "@/lib/experience/renderer/assets/classroom-ambient";
import { isGymAmbientActive } from "@/lib/experience/renderer/assets/gym-ambient";
import { isLaboratoryAmbientActive } from "@/lib/experience/renderer/assets/laboratory-ambient";
import { isLibraryAmbientActive } from "@/lib/experience/renderer/assets/library-ambient";
import { isWorkspaceAmbientActive } from "@/lib/experience/renderer/assets/workspace-ambient";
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

export type RoomShellProfile =
  | "bedroom"
  | "commute"
  | "classroom"
  | "laboratory"
  | "library"
  | "gym"
  | "workspace"
  | "standard";

export type CommuteAmbientState = Readonly<{
  active: boolean;
  reducedMotion: boolean;
}>;

export type AnimatedRoomObjectsProps = {
  intent: ChapterTransitionIntent;
  interiorEnvelope: BoundingBox3;
  onProfileChange?: (profile: RoomShellProfile) => void;
  onAmbientChange?: (ambient: CommuteAmbientState) => void;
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

function getEnvelopeForChapter(
  chapterId: ChapterId,
  fallbackEnvelope: BoundingBox3,
): { envelope: BoundingBox3; validationOpts: typeof ROOM_VALIDATION_OPTIONS | Record<string, never> } {
  if (isBedroomChapterId(chapterId)) {
    return {
      envelope: BEDROOM_INTERIOR_ENVELOPE,
      validationOpts: {},
    };
  }
  return {
    envelope: fallbackEnvelope,
    validationOpts: ROOM_VALIDATION_OPTIONS,
  };
}

function getProfileForChapter(chapterId: ChapterId): RoomShellProfile {
  if (isBedroomChapterId(chapterId)) return "bedroom";
  if (isCommuteChapterId(chapterId)) return "commute";
  if (isClassroomChapterId(chapterId)) return "classroom";
  if (isLaboratoryChapterId(chapterId)) return "laboratory";
  if (isLibraryChapterId(chapterId)) return "library";
  if (isGymChapterId(chapterId)) return "gym";
  if (isWorkspaceChapterId(chapterId)) return "workspace";
  return "standard";
}

function resolveForChapter(
  chapterId: ChapterId,
  fallbackEnvelope: BoundingBox3,
): readonly SceneObjectTarget[] {
  // Commute, Classroom, Laboratory, Library, Gym, and Workspace profiles own their custom assemblies directly.
  if (
    isCommuteChapterId(chapterId) ||
    isClassroomChapterId(chapterId) ||
    isLaboratoryChapterId(chapterId) ||
    isLibraryChapterId(chapterId) ||
    isGymChapterId(chapterId) ||
    isWorkspaceChapterId(chapterId)
  ) {
    return [];
  }
  const { envelope, validationOpts } = getEnvelopeForChapter(
    chapterId,
    fallbackEnvelope,
  );
  // Reuse closing bedroom-night placements when rendering creative inside Bedroom B01.
  const targetChapterId: ChapterId =
    chapterId === "creative" ? "closing" : chapterId;
  return resolveTransitionTargets(
    experienceRegistry,
    targetChapterId,
    envelope,
    validationOpts,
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
  onProfileChange,
  onAmbientChange,
}: AnimatedRoomObjectsProps) {
  const invalidate = useThree((state) => state.invalidate);
  const lifecycleRef = useRef<TransitionLifecycle | null>(null);
  const groupsRef = useRef<Map<ObjectKey, THREE.Group>>(new Map());
  const wasActiveRef = useRef(false);
  const lastProfileRef = useRef<RoomShellProfile>(
    getProfileForChapter(intent.chapterId),
  );
  const lastAmbientRef = useRef<CommuteAmbientState>({
    active: false,
    reducedMotion: false,
  });

  const syncAmbient = useCallback(
    (lifecycle: TransitionLifecycle) => {
      const reducedMotion = lifecycle.getPolicy().reducedMotion;
      const documentVisible = !lifecycle.isHidden();
      const active =
        isCommuteAmbientActive({
          profile: lastProfileRef.current,
          documentVisible,
          reducedMotion,
        }) ||
        isClassroomAmbientActive({
          profile: lastProfileRef.current,
          documentVisible,
          reducedMotion,
        }) ||
        isLaboratoryAmbientActive({
          profile: lastProfileRef.current,
          documentVisible,
          reducedMotion,
        }) ||
        isLibraryAmbientActive({
          profile: lastProfileRef.current,
          documentVisible,
          reducedMotion,
        }) ||
        isGymAmbientActive({
          profile: lastProfileRef.current,
          documentVisible,
          reducedMotion,
        }) ||
        isWorkspaceAmbientActive({
          profile: lastProfileRef.current,
          documentVisible,
          reducedMotion,
        });
      if (
        lastAmbientRef.current.active !== active ||
        lastAmbientRef.current.reducedMotion !== reducedMotion
      ) {
        lastAmbientRef.current = { active, reducedMotion };
        onAmbientChange?.(lastAmbientRef.current);
      }
      if (active) {
        invalidate();
      }
    },
    [invalidate, onAmbientChange],
  );

  const notifyProfileIfReady = useCallback(
    (state: TransitionState) => {
      const desiredProfile = getProfileForChapter(state.desiredChapterId);
      const hasExiting = state.entries.some((e) => e.phase === "exiting");
      // Switch room profile only once outgoing furniture finishes exiting
      // (or immediately when no exits are active / reduced motion settled).
      if (!hasExiting && lastProfileRef.current !== desiredProfile) {
        lastProfileRef.current = desiredProfile;
        onProfileChange?.(desiredProfile);
      }
      if (lifecycleRef.current) {
        syncAmbient(lifecycleRef.current);
      }
    },
    [onProfileChange, syncAmbient],
  );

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
      syncAmbient(lifecycle);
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
    notifyProfileIfReady(nextState);
    invalidate();
  }, [
    applySampledPoses,
    intent.chapterId,
    intent.chapterRevision,
    intent.direction,
    interiorEnvelope,
    invalidate,
    notifyProfileIfReady,
    syncMembership,
    syncAmbient,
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
      notifyProfileIfReady(nextState);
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
      notifyProfileIfReady(nextState);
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
  }, [applySampledPoses, invalidate, notifyProfileIfReady, syncMembership]);

  // Clear local attempt refs on unmount (Strict Mode & renderer retry safe).
  useEffect(() => {
    const groups = groupsRef.current;
    return () => {
      groups.clear();
      lifecycleRef.current = null;
      wasActiveRef.current = false;
    };
  }, []);

  // Single demand-mode frame driver: invalidates while transition OR commute ambient is active.
  useFrame(() => {
    const lifecycle = lifecycleRef.current;
    if (!lifecycle) return;
    const ambientOn = lastAmbientRef.current.active;
    if (!lifecycle.isActive() && !wasActiveRef.current) {
      if (ambientOn) {
        invalidate();
      }
      return;
    }

    const sampled = lifecycle.sample(getMonotonicNowMs());
    for (const entry of sampled.entries) {
      const group = groupsRef.current.get(entry.key);
      if (!group) continue;
      applyPoseToGroup(group, entry.pose);
    }

    if (sampled.active) {
      wasActiveRef.current = true;
      notifyProfileIfReady(sampled.state);
      invalidate();
    } else {
      wasActiveRef.current = false;
      syncMembership(sampled.state);
      notifyProfileIfReady(sampled.state);
      if (lastAmbientRef.current.active) {
        invalidate();
      }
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
