"use client";

import { BEDROOM_PALETTE, BEDROOM_TEXTURES } from "@/lib/experience/renderer/room/bedroom-profile";
import { texturedMaterialProps, useLocalTexture } from "../use-local-texture";

/**
 * Repurposed canonical `nightstand` -> W3 low dark espresso storage chest
 * (0.62 x 0.55 x 0.44 m, local front +Z; rotated -PI/2 in room to face -X).
 */
export function BedroomChestModel() {
  const clothTex = useLocalTexture(BEDROOM_TEXTURES.chestCloth);
  const clothMat = texturedMaterialProps(clothTex, BEDROOM_PALETTE.blanketBurgundy);

  return (
    <group name="bedroom-low-chest">
      {/* Grounded low plinth (Y: 0 -> 0.05) */}
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[0.58, 0.05, 0.4]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.nightstandEspresso} roughness={0.58} />
      </mesh>
      {/* Espresso cabinet body (Y: 0.05 -> 0.52) */}
      <mesh position={[0, 0.285, -0.01]}>
        <boxGeometry args={[0.62, 0.47, 0.42]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.nightstandEspresso} roughness={0.5} />
      </mesh>
      {/* Top surface (Y: 0.52 -> 0.54) */}
      <mesh position={[0, 0.53, 0]}>
        <boxGeometry args={[0.62, 0.02, 0.44]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedWoodBevel} roughness={0.52} />
      </mesh>
      {/* Drawer front + round silver knobs (Photo B) */}
      <mesh position={[0, 0.3, 0.205]}>
        <boxGeometry args={[0.54, 0.36, 0.012]} />
        <meshStandardMaterial color="#271616" roughness={0.54} />
      </mesh>
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.34, 0.218]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.018, 12]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.3} metalness={0.9} />
        </mesh>
      ))}
      {/* Burgundy patterned cloth runner (Y: 0.54 -> 0.55) */}
      <mesh position={[0, 0.545, 0]}>
        <boxGeometry args={[0.58, 0.01, 0.4]} />
        <meshStandardMaterial key={clothTex ? "c1-tex" : "c1-solid"} {...clothMat} roughness={0.94} />
      </mesh>
      {/* Minimal non-identifying items resting on top (Photo B) */}
      <mesh position={[-0.08, 0.562, 0.02]}>
        <cylinderGeometry args={[0.075, 0.075, 0.024, 16]} />
        <meshStandardMaterial color="#DFDDD5" roughness={0.55} />
      </mesh>
      <mesh position={[0.16, 0.62, -0.06]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[0.14, 0.14, 0.02]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.blackNylon} roughness={0.72} />
      </mesh>
    </group>
  );
}

/**
 * Light-tan top metal-leg bench supporting a slouched matte-black nylon backpack
 * (0.58 x 0.83 x 0.40 m, local front +Z; rotated -PI/2 in room to face -X).
 */
export function BedroomBenchModel() {
  return (
    <group name="bedroom-bench-with-backpack">
      {/* 4 slim square silver steel legs (Y: 0 -> 0.405) */}
      {[
        [-0.25, -0.16],
        [0.25, -0.16],
        [-0.25, 0.16],
        [0.25, 0.16],
      ].map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh position={[0, 0.012, 0]}>
            <boxGeometry args={[0.028, 0.024, 0.028]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.nylonTrim} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.214, 0]}>
            <boxGeometry args={[0.024, 0.382, 0.024]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.34} metalness={0.85} />
          </mesh>
        </group>
      ))}
      {/* Lower side stretchers */}
      <mesh position={[-0.25, 0.1, 0]}>
        <boxGeometry args={[0.02, 0.02, 0.32]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.36} metalness={0.85} />
      </mesh>
      <mesh position={[0.25, 0.1, 0]}>
        <boxGeometry args={[0.02, 0.02, 0.32]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.36} metalness={0.85} />
      </mesh>
      {/* Light-tan wood top board (Y: 0.405 -> 0.43) */}
      <mesh position={[0, 0.4175, 0]}>
        <boxGeometry args={[0.58, 0.025, 0.4]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.benchTop} roughness={0.58} />
      </mesh>

      {/* Supported slouched black nylon backpack (Y: 0.43 -> 0.83) */}
      <group name="bench-backpack" position={[-0.04, 0.43, -0.02]}>
        <mesh position={[0, 0.18, 0]} scale={[1, 1.05, 0.82]}>
          <dodecahedronGeometry args={[0.17, 1]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.blackNylon} roughness={0.84} />
        </mesh>
        {/* Front pocket volume */}
        <mesh position={[0, 0.11, 0.12]}>
          <boxGeometry args={[0.22, 0.16, 0.06]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.nylonTrim} roughness={0.86} />
        </mesh>
        {/* Top carrying handle loop */}
        <mesh position={[0, 0.37, -0.02]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.032, 0.008, 6, 12, Math.PI]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.nylonTrim} roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Partially observed W2-side dark storage cabinet with patterned cloth,
 * neutral stacked items, and compact dark bag (0.52 x 1.08 x 0.42 m).
 */
export function BedroomLeftStorageModel() {
  const clothTex = useLocalTexture(BEDROOM_TEXTURES.chestCloth);
  const clothMat = texturedMaterialProps(clothTex, BEDROOM_PALETTE.blanketBurgundy);

  return (
    <group name="bedroom-left-storage">
      {/* Dark narrow cabinet (Y: 0 -> 0.76) */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.52, 0.76, 0.42]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.nightstandEspresso} roughness={0.54} />
      </mesh>
      {/* Top burgundy patterned cloth */}
      <mesh position={[0, 0.765, 0]}>
        <boxGeometry args={[0.5, 0.01, 0.4]} />
        <meshStandardMaterial key={clothTex ? "c2-tex" : "c2-solid"} {...clothMat} roughness={0.94} />
      </mesh>
      {/* Neutral rectangular stacked items */}
      <mesh position={[0.06, 0.81, 0.04]}>
        <boxGeometry args={[0.22, 0.08, 0.24]} />
        <meshStandardMaterial color="#8A8780" roughness={0.8} />
      </mesh>
      {/* Compact dark slumped nylon bag (Y: 0.77 -> 1.08) */}
      <mesh position={[-0.08, 0.92, -0.04]} scale={[0.92, 1.05, 0.85]}>
        <dodecahedronGeometry args={[0.15, 1]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.blackNylon} roughness={0.85} />
      </mesh>
    </group>
  );
}
