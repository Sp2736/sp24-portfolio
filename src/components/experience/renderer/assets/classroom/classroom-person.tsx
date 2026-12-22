"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import {
  sampleLecturerArmAngle,
  sampleRaisedHandAngle,
} from "@/lib/experience/renderer/assets/classroom-ambient";
import {
  CLASSROOM_LECTURER,
  type StudentSpec,
} from "@/lib/experience/renderer/assets/classroom-people";

export type StudentFigureProps = {
  spec: StudentSpec;
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * Anonymous seated college student facing local -X (toward teaching wall).
 * Seat pan top Y = 0.45; knees extend safely under desktop top Y = 0.75.
 */
export function ClassroomStudentFigure({
  spec,
  ambientActive,
  reducedMotion,
}: StudentFigureProps) {
  const raisedArmRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (spec.activity !== "Q" || !raisedArmRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    const angle = sampleRaisedHandAngle(
      elapsedRef.current + spec.phaseOffsetSec,
      reducedMotion,
    );
    raisedArmRef.current.rotation.z = angle;
  });

  const { activity, skinColor, hairColor, shirtColor, trouserColor } = spec;
  const torsoLeanZ = activity === "W" ? 0.16 : activity === "R" ? 0.12 : 0;
  const headTiltZ = activity === "W" ? 0.22 : activity === "R" ? 0.26 : 0;
  const yawY =
    activity === "D" && spec.discussTowardZ
      ? spec.discussTowardZ * -0.34
      : 0;

  return (
    <group name={`student-${spec.actorId}`} position={[0, 0.45, 0]} rotation={[0, yawY, 0]}>
      {/* Pelvis / thighs resting on chair pan toward -X */}
      <mesh position={[-0.08, 0.055, 0]}>
        <boxGeometry args={[0.3, 0.11, 0.28]} />
        <meshStandardMaterial color={trouserColor} roughness={0.86} />
      </mesh>
      {/* Shins descending cleanly to floor Y = 0 */}
      {[-0.085, 0.085].map((z) => (
        <group key={z} position={[-0.22, -0.18, z]}>
          <mesh>
            <cylinderGeometry args={[0.048, 0.042, 0.42, 8]} />
            <meshStandardMaterial color={trouserColor} roughness={0.86} />
          </mesh>
          <mesh position={[-0.05, -0.24, 0]}>
            <boxGeometry args={[0.17, 0.06, 0.085]} />
            <meshStandardMaterial color="#1F2124" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Upper torso */}
      <group position={[0.02, 0.11, 0]} rotation={[0, 0, torsoLeanZ]}>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.18, 0.44, 0.31]} />
          <meshStandardMaterial color={shirtColor} roughness={0.88} />
        </mesh>

        {/* Arms tailored to academic activity */}
        {activity === "Q" ? (
          <>
            <mesh position={[-0.1, 0.24, 0.14]} rotation={[0, 0, 0.9]}>
              <cylinderGeometry args={[0.036, 0.032, 0.28, 8]} />
              <meshStandardMaterial color={shirtColor} roughness={0.88} />
            </mesh>
            <group ref={raisedArmRef} position={[-0.02, 0.38, -0.17]}>
              <mesh position={[0, 0.18, 0]}>
                <cylinderGeometry args={[0.036, 0.032, 0.36, 8]} />
                <meshStandardMaterial color={shirtColor} roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.39, 0]}>
                <sphereGeometry args={[0.038, 8, 8]} />
                <meshStandardMaterial color={skinColor} roughness={0.78} />
              </mesh>
            </group>
          </>
        ) : (
          [-0.14, 0.14].map((z) => (
            <mesh
              key={z}
              position={[-0.13, 0.21, z]}
              rotation={[0, 0, activity === "W" || activity === "R" ? 1.15 : 0.72]}
            >
              <cylinderGeometry args={[0.035, 0.031, 0.28, 8]} />
              <meshStandardMaterial color={shirtColor} roughness={0.88} />
            </mesh>
          ))
        )}

        {/* Head & hair */}
        <group position={[0, 0.56, 0]} rotation={[0, 0, headTiltZ]}>
          <mesh>
            <sphereGeometry args={[0.105, 12, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.78} />
          </mesh>
          <mesh position={[0.015, 0.045, 0]}>
            <sphereGeometry args={[0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={hairColor} roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export type ClassroomLecturerProps = {
  position: readonly [number, number, number];
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * Standing anonymous lecturer facing +X toward the class with a restrained
 * gesturing arm toward the teaching board.
 */
export function ClassroomLecturer({
  position,
  ambientActive,
  reducedMotion,
}: ClassroomLecturerProps) {
  const gestureArmRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!gestureArmRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    gestureArmRef.current.rotation.z = -sampleLecturerArmAngle(
      elapsedRef.current,
      reducedMotion,
    );
  });

  const { skinColor, hairColor, shirtColor, trouserColor } = CLASSROOM_LECTURER;

  return (
    <group name="college-lecturer" position={[...position]}>
      {/* Grounded legs & shoes */}
      {[-0.09, 0.09].map((z) => (
        <group key={z} position={[0, 0.44, z]}>
          <mesh>
            <cylinderGeometry args={[0.056, 0.048, 0.82, 8]} />
            <meshStandardMaterial color={trouserColor} roughness={0.86} />
          </mesh>
          <mesh position={[0.05, -0.41, 0]}>
            <boxGeometry args={[0.2, 0.06, 0.09]} />
            <meshStandardMaterial color="#1F2124" roughness={0.82} />
          </mesh>
        </group>
      ))}
      {/* Torso */}
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[0.22, 0.54, 0.36]} />
        <meshStandardMaterial color={shirtColor} roughness={0.86} />
      </mesh>
      {/* Relaxed resting arm */}
      <mesh position={[0.02, 1.06, 0.21]} rotation={[0, 0, -0.1]}>
        <cylinderGeometry args={[0.04, 0.036, 0.48, 8]} />
        <meshStandardMaterial color={shirtColor} roughness={0.86} />
      </mesh>
      {/* Restrained gesturing arm toward board */}
      <group ref={gestureArmRef} position={[0.04, 1.32, -0.21]}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.04, 0.036, 0.42, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.86} />
        </mesh>
      </group>
      {/* Head & hair */}
      <group position={[0, 1.54, 0]}>
        <mesh>
          <sphereGeometry args={[0.115, 12, 10]} />
          <meshStandardMaterial color={skinColor} roughness={0.78} />
        </mesh>
        <mesh position={[-0.015, 0.05, 0]}>
          <sphereGeometry args={[0.118, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
