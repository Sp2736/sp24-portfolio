"use client";

import { WORKSPACE_STAIR_SPEC } from "@/lib/experience/renderer/assets/workspace-layout";
import { WORKSPACE_PALETTE } from "@/lib/experience/renderer/room/workspace-profile";

/**
 * Signature abbreviated home staircase adjacent to desk (+Z side):
 * - 5 cream/ivory stone treads & risers + elevated landing
 * - Warm brown triangular under-stair wood infill
 * - Closed dark brown landing door cropped cleanly at Y = 2.75
 * - Open ornate black wrought-iron railing with warm brass/gold rosettes
 *   (ZERO cloth, ZERO hanging items!)
 */
export function WorkspaceStair() {
  const { minX, minZ, maxZ, treadCount, treadGoingX, treadRiseY, landingLengthX } =
    WORKSPACE_STAIR_SPEC;
  const widthZ = maxZ - minZ;
  const cz = (minZ + maxZ) / 2;
  const railZ = minZ + 0.04;
  const topY = treadCount * treadRiseY; // 0.90 m

  return (
    <group name="workspace-staircase">
      {/* 5 stepped stone blocks rising toward -X */}
      {Array.from({ length: treadCount }).map((_, i) => {
        const height = (i + 1) * treadRiseY;
        const x = minX + landingLengthX + (treadCount - 1 - i + 0.5) * treadGoingX;
        return (
          <group key={i}>
            <mesh position={[x, height / 2, cz]} receiveShadow>
              <boxGeometry args={[treadGoingX, height, widthZ]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.stairRiser}
                roughness={0.65}
              />
            </mesh>
            {/* Subtle cream stone tread cap */}
            <mesh position={[x, height - 0.015, cz]} receiveShadow>
              <boxGeometry args={[treadGoingX + 0.015, 0.03, widthZ + 0.01]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.stairTread}
                roughness={0.55}
              />
            </mesh>
          </group>
        );
      })}

      {/* Elevated landing at -X end */}
      <mesh position={[minX + landingLengthX / 2, topY / 2, cz]} receiveShadow>
        <boxGeometry args={[landingLengthX, topY, widthZ]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.stairTread}
          roughness={0.58}
        />
      </mesh>

      {/* Dark warm brown under-stair wood infill cue */}
      <mesh position={[minX + landingLengthX + 0.48, 0.24, railZ + 0.01]}>
        <boxGeometry args={[0.92, 0.48, 0.03]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.stairInfill}
          roughness={0.62}
        />
      </mesh>

      {/* Dark brown closed elevated landing door (cropped at ceiling Y = 2.75) */}
      <mesh position={[minX - 0.005, 1.82, cz]}>
        <boxGeometry args={[0.04, 1.84, widthZ * 0.86]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.doorDark}
          roughness={0.75}
        />
      </mesh>

      {/* Ornate black wrought-iron balusters with warm gold floral rosettes */}
      <group name="workspace-ornamental-railing">
        {[0, 1, 2, 3].map((i) => {
          const x = minX + landingLengthX + (treadCount - 1 - i + 0.5) * treadGoingX;
          const baseH = (i + 1) * treadRiseY;
          return (
            <group key={i} position={[x, baseH, railZ]}>
              {/* Vertical iron stem */}
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[0.016, 0.88, 0.016]} />
                <meshStandardMaterial
                  color={WORKSPACE_PALETTE.railingIron}
                  roughness={0.55}
                  metalness={0.24}
                />
              </mesh>
              {/* Diamond lattice frame */}
              <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.13, 0.13, 0.014]} />
                <meshStandardMaterial
                  color={WORKSPACE_PALETTE.railingIron}
                  roughness={0.55}
                  metalness={0.24}
                />
              </mesh>
              {/* Warm muted brass/gold rosette centerpiece (W1/W2 signature) */}
              <mesh position={[0, 0.42, -0.012]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.012, 8]} />
                <meshStandardMaterial
                  color={WORKSPACE_PALETTE.railingGold}
                  roughness={0.49}
                  metalness={0.56}
                />
              </mesh>
            </group>
          );
        })}

        {/* Sloped black handrail connecting baluster tops */}
        <mesh
          position={[minX + landingLengthX + 0.68, 1.41, railZ]}
          rotation={[0, 0, -Math.atan2(treadRiseY, treadGoingX)]}
        >
          <boxGeometry args={[1.45, 0.04, 0.048]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.railingIron}
            roughness={0.52}
            metalness={0.28}
          />
        </mesh>
      </group>
    </group>
  );
}
