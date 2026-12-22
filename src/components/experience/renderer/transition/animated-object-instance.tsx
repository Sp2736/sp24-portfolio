"use client";

import { useCallback } from "react";
import type * as THREE from "three";
import type { ObjectKey, SceneObjectTarget } from "@/lib/experience/renderer/transition";
import { ObjectAssetVisual } from "../assets";

export type AnimatedObjectInstanceProps = {
  objectKey: ObjectKey;
  target: SceneObjectTarget;
  registerGroup: (key: ObjectKey, group: THREE.Group | null) => void;
};

/**
 * Single animated object wrapper keyed by canonical ObjectId.
 * Transform and visibility are owned strictly by the parent lifecycle driver
 * via imperative THREE.Group ref mutation (zero per-frame React rerenders).
 */
export function AnimatedObjectInstance({
  objectKey,
  target,
  registerGroup,
}: AnimatedObjectInstanceProps) {
  const handleRef = useCallback(
    (node: THREE.Group | null) => {
      registerGroup(objectKey, node);
    },
    [objectKey, registerGroup],
  );

  return (
    <group
      ref={handleRef}
      name={`object-slot-${objectKey}`}
      position={[...target.canonicalPose.position]}
      rotation={[...target.canonicalPose.rotation]}
      scale={[...target.canonicalPose.scale]}
      visible={false}
    >
      <ObjectAssetVisual asset={target.asset} />
    </group>
  );
}
