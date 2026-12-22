"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import {
  sampleMentorArmAngle,
  sampleTypingWristOffset,
} from "@/lib/experience/renderer/assets/laboratory-ambient";
import {
  LAB_MENTOR,
  type LabStudentSpec,
} from "@/lib/experience/renderer/assets/laboratory-people";
import { LAB_CHAIR_SEAT_TOP_Y } from "@/lib/experience/renderer/assets/laboratory-layout";

export type LabStudentFigureProps = {
  spec: LabStudentSpec;
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * Anonymous seated lab student facing local -Z (toward own monitor).
 * Pelvis rests at seat top Y = 0.47; feet grounded strictly at Y = 0.00.
 */
export function LabStudentFigure({
  spec,
  ambientActive,
  reducedMotion,
}: LabStudentFigureProps) {
  const leftArmRef = useRef<THREE.Mesh | null>(null);
  const rightArmRef = useRef<THREE.Mesh | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (spec.activity !== "T") return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    const offL = sampleTypingWristOffset(
      elapsedRef.current,
      spec.phaseOffsetSec,
      reducedMotion,
    );
    const offR = sampleTypingWristOffset(
      elapsedRef.current,
      spec.phaseOffsetSec + 0.35,
      reducedMotion,
    );
    if (leftArmRef.current) leftArmRef.current.position.y = 0.22 + offL;
    if (rightArmRef.current) rightArmRef.current.position.y = 0.22 + offR;
  });

  const { activity, skinColor, hairColor, shirtColor, trouserColor } = spec;
  const yawY =
    activity === "D" && spec.discussTowardX ? spec.discussTowardX * 0.28 : 0;
  const torsoLeanX = activity === "T" || activity === "N" ? -0.1 : -0.04;
  const headTiltX = activity === "N" ? 0.22 : activity === "T" ? 0.1 : 0.06;

  return (
    <group
      name={spec.actorId}
      position={[0, LAB_CHAIR_SEAT_TOP_Y, 0]}
      rotation={[0, yawY, 0]}
    >
      {/* Pelvis / thighs extending forward toward -Z under desktop */}
      <mesh position={[0, 0.055, -0.08]}>
        <boxGeometry args={[0.29, 0.11, 0.31]} />
        <meshStandardMaterial color={trouserColor} roughness={0.86} />
      </mesh>
      {/* Shins descending cleanly to floor Y = 0 */}
      {[-0.085, 0.085].map((x) => (
        <group key={x} position={[x, -0.19, -0.21]}>
          <mesh>
            <cylinderGeometry args={[0.048, 0.042, 0.44, 8]} />
            <meshStandardMaterial color={trouserColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.25, -0.05]}>
            <boxGeometry args={[0.088, 0.06, 0.17]} />
            <meshStandardMaterial color="#1E2023" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Upper torso */}
      <group position={[0, 0.11, 0.02]} rotation={[torsoLeanX, 0, 0]}>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.31, 0.44, 0.18]} />
          <meshStandardMaterial color={shirtColor} roughness={0.88} />
        </mesh>

        {/* Forearms reaching toward keyboard/mouse/notes (-Z) */}
        <mesh
          ref={leftArmRef}
          position={[-0.145, 0.22, -0.15]}
          rotation={[1.18, 0, 0]}
        >
          <cylinderGeometry args={[0.035, 0.03, 0.28, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.88} />
        </mesh>
        <mesh
          ref={rightArmRef}
          position={[0.145, 0.22, -0.15]}
          rotation={[1.18, 0, 0]}
        >
          <cylinderGeometry args={[0.035, 0.03, 0.28, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.88} />
        </mesh>

        {/* Head & hair */}
        <group position={[0, 0.56, 0]} rotation={[headTiltX, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.105, 12, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.045, 0.015]}>
            <sphereGeometry
              args={[0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]}
            />
            <meshStandardMaterial color={hairColor} roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export type LabMentorFigureProps = {
  position: readonly [number, number, number];
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * Standing anonymous lab mentor facing +X with grounded shoes (Y = 0)
 * and a calm explanatory arm gesture.
 */
export function LabMentorFigure({
  position,
  ambientActive,
  reducedMotion,
}: LabMentorFigureProps) {
  const gestureArmRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!gestureArmRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    gestureArmRef.current.rotation.z = -sampleMentorArmAngle(
      elapsedRef.current,
      reducedMotion,
    );
  });

  const { skinColor, hairColor, shirtColor, trouserColor } = LAB_MENTOR;

  return (
    <group name="lab-mentor" position={[...position]}>
      {[-0.09, 0.09].map((z) => (
        <group key={z} position={[0, 0.44, z]}>
          <mesh>
            <cylinderGeometry args={[0.056, 0.048, 0.82, 8]} />
            <meshStandardMaterial color={trouserColor} roughness={0.86} />
          </mesh>
          <mesh position={[0.05, -0.41, 0]}>
            <boxGeometry args={[0.2, 0.06, 0.09]} />
            <meshStandardMaterial color="#1E2023" roughness={0.82} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[0.22, 0.54, 0.36]} />
        <meshStandardMaterial color={shirtColor} roughness={0.86} />
      </mesh>
      <mesh position={[0.02, 1.06, 0.21]} rotation={[0, 0, -0.1]}>
        <cylinderGeometry args={[0.04, 0.036, 0.48, 8]} />
        <meshStandardMaterial color={shirtColor} roughness={0.86} />
      </mesh>
      <group ref={gestureArmRef} position={[0.04, 1.32, -0.21]}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.04, 0.036, 0.42, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.86} />
        </mesh>
      </group>
      <group position={[0, 1.54, 0]}>
        <mesh>
          <sphereGeometry args={[0.115, 12, 10]} />
          <meshStandardMaterial color={skinColor} roughness={0.78} />
        </mesh>
        <mesh position={[-0.015, 0.05, 0]}>
          <sphereGeometry
            args={[0.118, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]}
          />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
