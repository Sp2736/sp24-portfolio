"use client";

import type { LightingPreset } from "@/domain";

export type CalibrationSceneProps = {
  lighting: LightingPreset;
};

const LIGHTING_PRESETS: Record<
  LightingPreset,
  Readonly<{
    background: string;
    ambientIntensity: number;
    keyColor: string;
    keyIntensity: number;
  }>
> = {
  morning: {
    background: "#F2F0EB",
    ambientIntensity: 0.72,
    keyColor: "#FFF5E6",
    keyIntensity: 0.95,
  },
  day: {
    background: "#F2F0EB",
    ambientIntensity: 0.8,
    keyColor: "#FFFFFF",
    keyIntensity: 1.05,
  },
  evening: {
    background: "#EAE6DF",
    ambientIntensity: 0.62,
    keyColor: "#FFE4C8",
    keyIntensity: 0.85,
  },
  night: {
    background: "#E2DFD7",
    ambientIntensity: 0.5,
    keyColor: "#DCE6F2",
    keyIntensity: 0.7,
  },
};

export function CalibrationScene({ lighting }: CalibrationSceneProps) {
  const preset = LIGHTING_PRESETS[lighting];

  return (
    <>
      <color attach="background" args={[preset.background]} />
      <ambientLight intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={["#F8F6F1", "#CBC7BE", 0.45]}
        position={[0, 6, 0]}
      />
      <directionalLight
        position={[6, 9, 5]}
        intensity={preset.keyIntensity}
        color={preset.keyColor}
      />

      {/* 4m x 3m architectural calibration plinth */}
      <mesh position={[0, -0.07, 0]}>
        <boxGeometry args={[4, 0.14, 3]} />
        <meshStandardMaterial color="#E4E1D9" roughness={0.9} metalness={0.04} />
      </mesh>

      {/* Quiet non-semantic architectural massing study blocks */}
      <mesh position={[-0.75, 0.45, -0.35]}>
        <boxGeometry args={[1.1, 0.9, 0.85]} />
        <meshStandardMaterial color="#F8F6F1" roughness={0.85} metalness={0.04} />
      </mesh>

      <mesh position={[0.65, 0.3, 0.25]}>
        <boxGeometry args={[1.3, 0.6, 0.9]} />
        <meshStandardMaterial color="#CBC7BE" roughness={0.88} metalness={0.05} />
      </mesh>

      <mesh position={[0.7, 0.65, -0.65]}>
        <boxGeometry args={[0.55, 1.3, 0.55]} />
        <meshStandardMaterial color="#B6B9B6" roughness={0.8} metalness={0.12} />
      </mesh>
    </>
  );
}
