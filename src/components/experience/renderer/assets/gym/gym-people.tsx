"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import {
  sampleBenchPressOffset,
  sampleCablePullOffset,
  sampleCurlAngle,
  sampleLegLeverAngle,
  sampleTurfStretchAngle,
} from "@/lib/experience/renderer/assets/gym-ambient";
import { GYM_ACTORS } from "@/lib/experience/renderer/assets/gym-people";
import {
  GYM_HELD_BY_GP1,
  GYM_HELD_BY_GP2,
} from "@/lib/experience/renderer/assets/gym-weights";
import { GymDumbbell } from "./gym-equipment";

export type GymFiguresProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * 5 original anonymous gym users in plain bright-contrast unbranded clothing.
 * ALL 5 actors animate smoothly from the single shared demand-mode frame driver:
 * - G-P1: incline bench press with held dumbbells `u1-l`/`u1-r`
 * - G-P2: alternating bicep curls with held dumbbells `u4-l`/`u4-r`
 * - G-P3: cable row pull synchronized with moving handle & stack
 * - G-P4: leg extension synchronized with red machine M1 lever
 * - G-P5: side-to-side overhead turf stretch
 */
export function GymFigures({ ambientActive, reducedMotion }: GymFiguresProps) {
  const gp1ArmsRef = useRef<THREE.Group | null>(null);
  const gp2LeftArmRef = useRef<THREE.Group | null>(null);
  const gp2RightArmRef = useRef<THREE.Group | null>(null);
  const gp3TorsoRef = useRef<THREE.Group | null>(null);
  const gp4LegsRef = useRef<THREE.Group | null>(null);
  const gp5TorsoRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    const t = elapsedRef.current;

    // G-P1: bench press lift
    if (gp1ArmsRef.current) {
      gp1ArmsRef.current.position.y =
        0.92 + sampleBenchPressOffset(t, reducedMotion);
    }
    // G-P2: alternating left/right dumbbell curls
    if (gp2LeftArmRef.current) {
      gp2LeftArmRef.current.rotation.x = sampleCurlAngle(t, 0, reducedMotion);
    }
    if (gp2RightArmRef.current) {
      gp2RightArmRef.current.rotation.x = sampleCurlAngle(t, 1.4, reducedMotion);
    }
    // G-P3: cable pull torso lean synchronized with cable station handle
    if (gp3TorsoRef.current) {
      const pull = sampleCablePullOffset(t, reducedMotion);
      gp3TorsoRef.current.rotation.x = pull * 0.55;
      gp3TorsoRef.current.position.z = pull * 0.35;
    }
    // G-P4: lower-leg extension synchronized with M1 pivoting lever
    if (gp4LegsRef.current) {
      gp4LegsRef.current.rotation.x = sampleLegLeverAngle(t, reducedMotion);
    }
    // G-P5: gentle side-to-side overhead turf stretch
    if (gp5TorsoRef.current) {
      gp5TorsoRef.current.rotation.z = sampleTurfStretchAngle(t, reducedMotion);
    }
  });

  const [p1, p2, p3, p4, p5] = GYM_ACTORS;

  return (
    <group name="gym-actors">
      {/* G-P1: Reclined/seated on adjustable bench A holding upper pair 2 */}
      <group name={p1.actorId} position={[...p1.position]}>
        <mesh position={[0.25, 0.52, 0]}>
          <boxGeometry args={[0.3, 0.13, 0.28]} />
          <meshStandardMaterial color={p1.trouserColor} roughness={0.82} />
        </mesh>
        {[-0.1, 0.1].map((z) => (
          <mesh key={z} position={[0.45, 0.22, z]}>
            <cylinderGeometry args={[0.048, 0.042, 0.44, 8]} />
            <meshStandardMaterial color={p1.trouserColor} roughness={0.82} />
          </mesh>
        ))}
        <mesh position={[-0.1, 0.74, 0]} rotation={[0, 0, -0.58]}>
          <boxGeometry args={[0.52, 0.18, 0.3]} />
          <meshStandardMaterial color="#5880A8" roughness={0.82} />
        </mesh>
        <mesh position={[-0.36, 0.96, 0]}>
          <sphereGeometry args={[0.108, 12, 10]} />
          <meshStandardMaterial color={p1.skinColor} roughness={0.75} />
        </mesh>
        <group ref={gp1ArmsRef} position={[-0.08, 0.92, 0]}>
          {[-0.22, 0.22].map((z, idx) => (
            <group key={z} position={[0, 0, z]}>
              <mesh position={[0, -0.09, 0]}>
                <cylinderGeometry args={[0.036, 0.032, 0.26, 8]} />
                <meshStandardMaterial color="#5880A8" roughness={0.82} />
              </mesh>
              <GymDumbbell
                spec={GYM_HELD_BY_GP1[idx]}
                position={[0, 0.06, 0]}
              />
            </group>
          ))}
        </group>
      </group>

      {/* G-P2: Standing near dumbbell rack performing alternating curls */}
      <group name={p2.actorId} position={[...p2.position]} rotation={[0, p2.yawRad, 0]}>
        {[-0.09, 0.09].map((x) => (
          <group key={x} position={[x, 0.44, 0]}>
            <mesh>
              <cylinderGeometry args={[0.052, 0.044, 0.82, 8]} />
              <meshStandardMaterial color="#485058" roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.41, -0.04]}>
              <boxGeometry args={[0.088, 0.06, 0.18]} />
              <meshStandardMaterial color="#2C3036" roughness={0.82} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.32, 0.54, 0.2]} />
          <meshStandardMaterial color="#D8A45E" roughness={0.82} />
        </mesh>
        {/* Left curling arm pivoting at elbow/shoulder */}
        <group ref={gp2LeftArmRef} position={[-0.22, 1.18, -0.02]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.036, 0.032, 0.36, 8]} />
            <meshStandardMaterial color="#D8A45E" roughness={0.82} />
          </mesh>
          <GymDumbbell spec={GYM_HELD_BY_GP2[0]} position={[0, -0.34, 0]} />
        </group>
        {/* Right curling arm alternating phase */}
        <group ref={gp2RightArmRef} position={[0.22, 1.18, -0.02]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.036, 0.032, 0.36, 8]} />
            <meshStandardMaterial color="#D8A45E" roughness={0.82} />
          </mesh>
          <GymDumbbell spec={GYM_HELD_BY_GP2[1]} position={[0, -0.34, 0]} />
        </group>
        <mesh position={[0, 1.54, 0]}>
          <sphereGeometry args={[0.112, 12, 10]} />
          <meshStandardMaterial color={p2.skinColor} roughness={0.75} />
        </mesh>
      </group>

      {/* G-P3: Standing facing -X cable station with synchronized row lean */}
      <group name={p3.actorId} position={[...p3.position]} rotation={[0, p3.yawRad, 0]}>
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, 0.44, 0]}>
            <cylinderGeometry args={[0.052, 0.044, 0.88, 8]} />
            <meshStandardMaterial color="#485058" roughness={0.82} />
          </mesh>
        ))}
        <group ref={gp3TorsoRef} position={[0, 0.88, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.32, 0.54, 0.2]} />
            <meshStandardMaterial color="#7FA878" roughness={0.82} />
          </mesh>
          {[-0.14, 0.14].map((x) => (
            <mesh key={x} position={[x, 0.36, -0.22]} rotation={[1.38, 0, 0]}>
              <cylinderGeometry args={[0.036, 0.032, 0.44, 8]} />
              <meshStandardMaterial color="#7FA878" roughness={0.82} />
            </mesh>
          ))}
          <mesh position={[0, 0.66, 0]}>
            <sphereGeometry args={[0.112, 12, 10]} />
            <meshStandardMaterial color={p3.skinColor} roughness={0.75} />
          </mesh>
        </group>
      </group>

      {/* G-P4: Seated inside red machine M1 with animated leg extension */}
      <group name={p4.actorId} position={[...p4.position]} rotation={[0, p4.yawRad, 0]}>
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[0.29, 0.12, 0.29]} />
          <meshStandardMaterial color="#485058" roughness={0.82} />
        </mesh>
        <group ref={gp4LegsRef} position={[0, 0.54, -0.14]}>
          {[-0.085, 0.085].map((x) => (
            <mesh key={x} position={[x, -0.18, -0.14]} rotation={[0.45, 0, 0]}>
              <cylinderGeometry args={[0.048, 0.042, 0.46, 8]} />
              <meshStandardMaterial color="#485058" roughness={0.82} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0.9, 0.14]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.31, 0.48, 0.18]} />
          <meshStandardMaterial color="#B56E78" roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.28, 0.18]}>
          <sphereGeometry args={[0.11, 12, 10]} />
          <meshStandardMaterial color={p4.skinColor} roughness={0.75} />
        </mesh>
      </group>

      {/* G-P5: Smooth side-to-side overhead turf stretch */}
      <group name={p5.actorId} position={[...p5.position]} rotation={[0, p5.yawRad, 0]}>
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, 0.44, 0]}>
            <cylinderGeometry args={[0.052, 0.044, 0.88, 8]} />
            <meshStandardMaterial color="#485058" roughness={0.82} />
          </mesh>
        ))}
        <group ref={gp5TorsoRef} position={[0, 0.88, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.32, 0.54, 0.2]} />
            <meshStandardMaterial color="#D8DCE0" roughness={0.82} />
          </mesh>
          <mesh position={[-0.22, 0.52, 0]} rotation={[0, 0, 0.55]}>
            <cylinderGeometry args={[0.036, 0.032, 0.44, 8]} />
            <meshStandardMaterial color="#D8DCE0" roughness={0.82} />
          </mesh>
          <mesh position={[0.22, 0.52, 0]} rotation={[0, 0, -0.55]}>
            <cylinderGeometry args={[0.036, 0.032, 0.44, 8]} />
            <meshStandardMaterial color="#D8DCE0" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <sphereGeometry args={[0.112, 12, 10]} />
            <meshStandardMaterial color={p5.skinColor} roughness={0.75} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
