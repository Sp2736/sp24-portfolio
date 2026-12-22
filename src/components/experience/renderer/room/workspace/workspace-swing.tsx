"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { sampleWorkspaceSwingAngleRad } from "@/lib/experience/renderer/assets/workspace-ambient";
import { WORKSPACE_SWING_SPEC } from "@/lib/experience/renderer/assets/workspace-layout";
import { WORKSPACE_PALETTE } from "@/lib/experience/renderer/room/workspace-profile";

export type WorkspaceSwingProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * Iconic mustard-yellow hanging swing chair (clean & EMPTY — ZERO laundry/towel!).
 * Structurally suspended from ws-swing-beam bottom Y = 2.61 via upper chains,
 * warm wooden spreader bar, and braided ecru rope webbing.
 */
export function WorkspaceSwing({
  ambientActive,
  reducedMotion,
}: WorkspaceSwingProps) {
  const pivotRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);
  const { beamMountX, beamMountZ, pivotY, spreaderY, spreaderWidthZ } =
    WORKSPACE_SWING_SPEC;
  const localSpreaderY = spreaderY - pivotY; // -0.69
  const localSeatY = WORKSPACE_SWING_SPEC.seatCenter[1] - pivotY; // -2.12

  useFrame((_, delta) => {
    if (!pivotRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    pivotRef.current.rotation.z = sampleWorkspaceSwingAngleRad(
      elapsedRef.current,
      reducedMotion,
    );
  });

  return (
    <group
      ref={pivotRef}
      name="workspace-swing"
      position={[beamMountX, pivotY, beamMountZ]}
    >
      {/* Overhead steel ceiling anchor bracket socketed into ws-swing-beam */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[0.14, 0.04, 0.14]} />
        <meshStandardMaterial color="#3A3B3D" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* Two upper angled steel suspension chains/rods meeting spreader bar ends */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[0, localSpreaderY / 2, (side * spreaderWidthZ) / 4]}
          rotation={[side * -0.58, 0, 0]}
        >
          <cylinderGeometry args={[0.008, 0.008, 0.84, 8]} />
          <meshStandardMaterial color="#6D7074" roughness={0.42} metalness={0.72} />
        </mesh>
      ))}

      {/* Natural brown wooden spreader bar */}
      <mesh position={[0, localSpreaderY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.024, spreaderWidthZ + 0.04, 10]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.swingWood}
          roughness={0.71}
        />
      </mesh>

      {/* Braided cream/grey cotton rope webbing on both sides (6 strands each) */}
      {[-1, 1].map((side) =>
        [-0.22, -0.14, -0.05, 0.05, 0.14, 0.22].map((dx, idx) => (
          <mesh
            key={`${side}-${idx}`}
            position={[
              dx * 0.65,
              (localSpreaderY + localSeatY) / 2,
              side * (spreaderWidthZ / 2 - 0.06),
            ]}
            rotation={[side * 0.07, 0, -dx * 0.25]}
          >
            <cylinderGeometry args={[0.006, 0.006, 1.46, 6]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.swingRope}
              roughness={0.92}
            />
          </mesh>
        )),
      )}

      {/* Clean, EMPTY mustard-yellow padded seat & tall tufted back cushions (facing +X) */}
      <group position={[0, localSeatY, 0]}>
        <mesh position={[0.02, 0.06, 0]}>
          <boxGeometry args={[0.62, 0.12, 0.68]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.swingCushion}
            roughness={0.94}
          />
        </mesh>
        <mesh position={[-0.23, 0.36, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.13, 0.58, 0.66]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.swingCushion}
            roughness={0.94}
          />
        </mesh>
        {/* Subtle fold trim accent */}
        <mesh position={[0.31, 0.06, 0]}>
          <boxGeometry args={[0.03, 0.08, 0.66]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.swingCushionFold}
            roughness={0.95}
          />
        </mesh>
      </group>
    </group>
  );
}
