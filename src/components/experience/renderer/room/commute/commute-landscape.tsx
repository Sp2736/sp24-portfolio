"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  COMMUTE_PALETTE,
  COMMUTE_PROFILE_SPEC,
  COMMUTE_TEXTURES,
} from "@/lib/experience/renderer/room/commute-profile";
import {
  COMMUTE_PARALLAX_SPEEDS,
  sampleParallaxOffset,
} from "@/lib/experience/renderer/assets/commute-ambient";
import {
  texturedMaterialProps,
  useLocalTexture,
} from "../../assets/use-local-texture";

export type CommuteLandscapeProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const TREE_COUNT = 10;
const DASH_COUNT = 8;
const VISTA_SPAN_X = COMMUTE_PROFILE_SPEC.lengthX; // 5.0m bounded width

/**
 * Bounded golden-hour roadside vista positioned strictly outside the far-side
 * window plane (Z < -1.24). ONE coherent sky & sun backdrop across all 4
 * windows, with subtle -X parallax drift for road dashes and backlit trees.
 */
export function CommuteLandscape({
  ambientActive,
  reducedMotion,
}: CommuteLandscapeProps) {
  const skyTex = useLocalTexture(COMMUTE_TEXTURES.goldenSky);
  const skyMat = texturedMaterialProps(skyTex, COMMUTE_PALETTE.horizon);

  const treesRef = useRef<THREE.InstancedMesh | null>(null);
  const dashesRef = useRef<THREE.InstancedMesh | null>(null);
  const elapsedRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const updateProps = (elapsed: number) => {
      const trees = treesRef.current;
      if (trees) {
        const offset = sampleParallaxOffset(
          elapsed,
          COMMUTE_PARALLAX_SPEEDS.midTreesMps,
          VISTA_SPAN_X,
        );
        for (let i = 0; i < TREE_COUNT; i += 1) {
          const base = -VISTA_SPAN_X / 2 + ((i + 0.3) / TREE_COUNT) * VISTA_SPAN_X;
          let x = base - offset;
          if (x < -VISTA_SPAN_X / 2) x += VISTA_SPAN_X;
          const h = 0.42 + (i % 3) * 0.14;
          dummy.position.set(x, 1.05 + h / 2, -1.42);
          dummy.scale.set(0.28, h, 0.08);
          dummy.updateMatrix();
          trees.setMatrixAt(i, dummy.matrix);
        }
        trees.instanceMatrix.needsUpdate = true;
      }

      const dashes = dashesRef.current;
      if (dashes) {
        const offset = sampleParallaxOffset(
          elapsed,
          COMMUTE_PARALLAX_SPEEDS.nearRoadMps,
          VISTA_SPAN_X,
        );
        for (let i = 0; i < DASH_COUNT; i += 1) {
          const base = -VISTA_SPAN_X / 2 + ((i + 0.5) / DASH_COUNT) * VISTA_SPAN_X;
          let x = base - offset;
          if (x < -VISTA_SPAN_X / 2) x += VISTA_SPAN_X;
          dummy.position.set(x, 0.99, -1.32);
          dummy.scale.set(0.32, 0.025, 0.02);
          dummy.updateMatrix();
          dashes.setMatrixAt(i, dummy.matrix);
        }
        dashes.instanceMatrix.needsUpdate = true;
      }
    };

    updateProps(elapsedRef.current);
  }, [dummy]);

  useFrame((_, delta) => {
    if (!ambientActive || reducedMotion) return;
    elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);

    const trees = treesRef.current;
    if (trees) {
      const offset = sampleParallaxOffset(
        elapsedRef.current,
        COMMUTE_PARALLAX_SPEEDS.midTreesMps,
        VISTA_SPAN_X,
      );
      for (let i = 0; i < TREE_COUNT; i += 1) {
        const base = -VISTA_SPAN_X / 2 + ((i + 0.3) / TREE_COUNT) * VISTA_SPAN_X;
        let x = base - offset;
        if (x < -VISTA_SPAN_X / 2) x += VISTA_SPAN_X;
        const h = 0.42 + (i % 3) * 0.14;
        dummy.position.set(x, 1.05 + h / 2, -1.42);
        dummy.scale.set(0.28, h, 0.08);
        dummy.updateMatrix();
        trees.setMatrixAt(i, dummy.matrix);
      }
      trees.instanceMatrix.needsUpdate = true;
    }

    const dashes = dashesRef.current;
    if (dashes) {
      const offset = sampleParallaxOffset(
        elapsedRef.current,
        COMMUTE_PARALLAX_SPEEDS.nearRoadMps,
        VISTA_SPAN_X,
      );
      for (let i = 0; i < DASH_COUNT; i += 1) {
        const base = -VISTA_SPAN_X / 2 + ((i + 0.5) / DASH_COUNT) * VISTA_SPAN_X;
        let x = base - offset;
        if (x < -VISTA_SPAN_X / 2) x += VISTA_SPAN_X;
        dummy.position.set(x, 0.99, -1.32);
        dummy.scale.set(0.32, 0.025, 0.02);
        dummy.updateMatrix();
        dashes.setMatrixAt(i, dummy.matrix);
      }
      dashes.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="commute-golden-vista">
      {/* Single coherent golden-hour sky & low sun across all 4 far-side windows */}
      <mesh position={[0, 1.48, -1.52]}>
        <planeGeometry args={[VISTA_SPAN_X, 1.16]} />
        <meshBasicMaterial key={skyTex ? "sky-tex" : "sky-solid"} {...skyMat} />
      </mesh>

      {/* Road asphalt strip glimpsed cleanly at lower window edge */}
      <mesh position={[0, 0.98, -1.38]}>
        <boxGeometry args={[VISTA_SPAN_X, 0.14, 0.08]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.road} roughness={0.92} />
      </mesh>

      {/* Instanced backlit midground tree silhouettes */}
      <instancedMesh ref={treesRef} args={[undefined, undefined, TREE_COUNT]} name="vista-trees">
        <dodecahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.treesDark} roughness={0.95} />
      </instancedMesh>

      {/* Instanced cream lane markings */}
      <instancedMesh ref={dashesRef} args={[undefined, undefined, DASH_COUNT]} name="vista-lane-dashes">
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.laneLines} roughness={0.9} />
      </instancedMesh>
    </group>
  );
}
