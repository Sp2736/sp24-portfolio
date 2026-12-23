"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import {
  sampleCablePullOffset,
  sampleLegLeverAngle,
} from "@/lib/experience/renderer/assets/gym-ambient";
import { GYM_EQUIPMENT_ANCHORS } from "@/lib/experience/renderer/assets/gym-layout";
import {
  GYM_RACKED_DUMBBELLS,
  type GymDumbbellSpec,
} from "@/lib/experience/renderer/assets/gym-weights";
import { GYM_PALETTE } from "@/lib/experience/renderer/room/gym-profile";

export function GymDumbbell({
  spec,
  position,
  rotation = [0, 0, 0],
}: {
  spec: GymDumbbellSpec;
  position: readonly [number, number, number];
  rotation?: readonly [number, number, number];
}) {
  const halfSpan = spec.length / 2 - 0.036;
  return (
    <group
      name={spec.dumbbellId}
      position={[...position]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      {/* Steel central handle grip */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.017, 0.017, spec.length, 8]} />
        <meshStandardMaterial
          color={GYM_PALETTE.grip}
          roughness={0.44}
          metalness={0.62}
        />
      </mesh>
      {/* Unbranded black hex-like weighted heads */}
      {[-halfSpan, halfSpan].map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[spec.headRadius, spec.headRadius, 0.072, 6]} />
          <meshStandardMaterial color={GYM_PALETTE.rubberWeight} roughness={0.84} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Two-tier dark steel dumbbell rack holding 20 racked dumbbells (10 pairs);
 * upper pair 1 (`G-P1`) & upper pair 4 (`G-P2`) remain intentionally VACANT!
 */
export function DumbbellRack() {
  const { id, center, lengthX, depthZ, heightY } = GYM_EQUIPMENT_ANCHORS.rack;
  return (
    <group name={id} position={[...center]}>
      {/* End & center steel A-frame posts grounded at Y = 0 */}
      {[-lengthX / 2 + 0.08, 0, lengthX / 2 - 0.08].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[0.07, 0.05, depthZ]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steelDark}
              roughness={0.53}
              metalness={0.3}
            />
          </mesh>
          <mesh position={[0, heightY / 2, -0.06]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.065, heightY, 0.07]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steelDark}
              roughness={0.53}
              metalness={0.3}
            />
          </mesh>
        </group>
      ))}
      {/* Two angled steel saddle trays (Y = 0.39, 0.76) */}
      {[0.39, 0.76].map((ty) => (
        <mesh key={ty} position={[0, ty - 0.05, 0]}>
          <boxGeometry args={[lengthX, 0.045, 0.24]} />
          <meshStandardMaterial
            color={GYM_PALETTE.steelDark}
            roughness={0.53}
            metalness={0.3}
          />
        </mesh>
      ))}
      {/* 20 racked dumbbells (single-owner, zero duplicates of held weights!) */}
      {GYM_RACKED_DUMBBELLS.map((db) => (
        <GymDumbbell
          key={db.dumbbellId}
          spec={db}
          position={[db.rackX, db.rackTrayY + db.headRadius - 0.025, db.rackZ]}
        />
      ))}
    </group>
  );
}

export function AdjustableBench() {
  const { id, center } = GYM_EQUIPMENT_ANCHORS.benchA;
  return (
    <group name={id} position={[...center]}>
      {/* Stabilizer feet & central frame grounded strictly at Y = 0 */}
      {[-0.58, 0.58].map((x) => (
        <mesh key={x} position={[x, 0.025, 0]}>
          <boxGeometry args={[0.07, 0.05, 0.52]} />
          <meshStandardMaterial
            color={GYM_PALETTE.steelDark}
            roughness={0.52}
            metalness={0.32}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[1.22, 0.06, 0.07]} />
        <meshStandardMaterial
          color={GYM_PALETTE.steel}
          roughness={0.44}
          metalness={0.52}
        />
      </mesh>
      {/* Front flat seat pad */}
      <mesh position={[0.38, 0.45, 0]}>
        <boxGeometry args={[0.38, 0.065, 0.34]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
      {/* Angled incline back pad (~34 deg) */}
      <mesh position={[-0.22, 0.68, 0]} rotation={[0, 0, -0.58]}>
        <boxGeometry args={[0.84, 0.065, 0.32]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
    </group>
  );
}

export function FlatBench() {
  const { id, center, lengthX } = GYM_EQUIPMENT_ANCHORS.benchB;
  return (
    <group name={id} position={[...center]}>
      {[-0.52, 0.52].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[0.065, 0.05, 0.48]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steelDark}
              roughness={0.52}
              metalness={0.32}
            />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <boxGeometry args={[0.065, 0.4, 0.065]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steel}
              roughness={0.44}
              metalness={0.52}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[lengthX, 0.065, 0.34]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
    </group>
  );
}

/**
 * Unbranded silver/grey dual-stack cable station with linked bounded handle
 * motion and stack travel derived from the shared ambient evaluator.
 */
export function CableStation({
  ambientActive,
  reducedMotion,
}: {
  ambientActive: boolean;
  reducedMotion: boolean;
}) {
  const handleRef = useRef<THREE.Mesh | null>(null);
  const cableRef = useRef<THREE.Mesh | null>(null);
  const stackRef = useRef<THREE.Mesh | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    const pull = sampleCablePullOffset(elapsedRef.current, reducedMotion);
    if (handleRef.current) handleRef.current.position.x = 0.48 + pull;
    if (cableRef.current) {
      const len = 0.28 + pull;
      cableRef.current.scale.y = len / 0.44;
      cableRef.current.position.x = 0.22 + len / 2;
    }
    if (stackRef.current) stackRef.current.position.y = 0.56 + pull * 0.65;
  });

  const { id, center, widthZ, heightY } = GYM_EQUIPMENT_ANCHORS.cableStation;

  return (
    <group name={id} position={[...center]}>
      {/* Paired tall upright towers grounded at Y = 0 */}
      {[-widthZ / 2 + 0.08, widthZ / 2 - 0.08].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.76, 0.06, 0.18]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steelDark}
              roughness={0.53}
              metalness={0.3}
            />
          </mesh>
          <mesh position={[-0.28, heightY / 2, 0]}>
            <boxGeometry args={[0.09, heightY, 0.09]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steel}
              roughness={0.42}
              metalness={0.55}
            />
          </mesh>
          <mesh position={[0.18, heightY / 2, 0]}>
            <boxGeometry args={[0.08, heightY, 0.08]} />
            <meshStandardMaterial
              color={GYM_PALETTE.steel}
              roughness={0.42}
              metalness={0.55}
            />
          </mesh>
        </group>
      ))}
      {/* Top connecting beam */}
      <mesh position={[0, heightY - 0.05, 0]}>
        <boxGeometry args={[0.62, 0.1, widthZ]} />
        <meshStandardMaterial
          color={GYM_PALETTE.steel}
          roughness={0.42}
          metalness={0.55}
        />
      </mesh>
      {/* Static side guard stack & animated central stack */}
      <mesh position={[-0.12, 0.56, -0.45]}>
        <boxGeometry args={[0.22, 0.72, 0.34]} />
        <meshStandardMaterial color={GYM_PALETTE.weightStack} roughness={0.73} />
      </mesh>
      <mesh ref={stackRef} position={[-0.12, 0.56, 0.45]}>
        <boxGeometry args={[0.22, 0.62, 0.34]} />
        <meshStandardMaterial color={GYM_PALETTE.weightStack} roughness={0.73} />
      </mesh>
      {/* Pulley guide & moving cable handle toward +X */}
      <mesh position={[0.22, 1.32, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
        <meshStandardMaterial color={GYM_PALETTE.pulley} roughness={0.57} />
      </mesh>
      <mesh ref={cableRef} position={[0.42, 1.32, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.01, 0.01, 0.44, 6]} />
        <meshStandardMaterial color={GYM_PALETTE.cable} roughness={0.65} />
      </mesh>
      <mesh ref={handleRef} position={[0.48, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.28, 8]} />
        <meshStandardMaterial color={GYM_PALETTE.grip} roughness={0.44} metalness={0.62} />
      </mesh>
    </group>
  );
}

/**
 * Red-framed seated strength unit M1 (unbranded, linked padded lever motion).
 */
export function RedMachineM1({
  ambientActive,
  reducedMotion,
}: {
  ambientActive: boolean;
  reducedMotion: boolean;
}) {
  const leverRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!leverRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    leverRef.current.rotation.z = -sampleLegLeverAngle(
      elapsedRef.current,
      reducedMotion,
    );
  });

  const { id, center } = GYM_EQUIPMENT_ANCHORS.machineM1;
  return (
    <group name={id} position={[...center]}>
      {/* Red tubular grounded base */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.45, 0.1, 0.92]} />
        <meshStandardMaterial
          color={GYM_PALETTE.redFrame}
          roughness={0.55}
          metalness={0.22}
        />
      </mesh>
      {/* Seat & backrest */}
      <mesh position={[0.08, 0.5, 0]}>
        <boxGeometry args={[0.52, 0.09, 0.48]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
      <mesh position={[0.38, 0.86, 0]} rotation={[0, 0, 0.16]}>
        <boxGeometry args={[0.09, 0.62, 0.44]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
      {/* Side weight-arm upright */}
      <mesh position={[0.42, 0.46, 0]}>
        <boxGeometry args={[0.12, 0.78, 0.14]} />
        <meshStandardMaterial
          color={GYM_PALETTE.redFrame}
          roughness={0.55}
          metalness={0.22}
        />
      </mesh>
      {/* Linked pivoting leg lever pad */}
      <group ref={leverRef} position={[-0.22, 0.48, 0]}>
        <mesh position={[-0.18, -0.18, 0]} rotation={[0, 0, -0.68]}>
          <boxGeometry args={[0.06, 0.42, 0.08]} />
          <meshStandardMaterial
            color={GYM_PALETTE.steelDark}
            roughness={0.53}
            metalness={0.3}
          />
        </mesh>
        <mesh position={[-0.32, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.062, 0.062, 0.46, 12]} />
          <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Second distinct empty red-framed compact machine M2 (unbranded).
 */
export function RedMachineM2() {
  const { id, center } = GYM_EQUIPMENT_ANCHORS.machineM2;
  return (
    <group name={id} position={[...center]}>
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[1.22, 0.09, 0.82]} />
        <meshStandardMaterial
          color={GYM_PALETTE.redFrame}
          roughness={0.55}
          metalness={0.22}
        />
      </mesh>
      <mesh position={[0.28, 0.56, 0]}>
        <boxGeometry args={[0.1, 0.96, 0.12]} />
        <meshStandardMaterial
          color={GYM_PALETTE.redAccent}
          roughness={0.57}
          metalness={0.18}
        />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[0.48, 0.08, 0.44]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
      <mesh position={[0.22, 0.78, 0]} rotation={[0, 0, 0.24]}>
        <boxGeometry args={[0.08, 0.46, 0.4]} />
        <meshStandardMaterial color={GYM_PALETTE.pad} roughness={0.75} />
      </mesh>
      {/* Twin unbranded red lever handles */}
      {[-0.36, 0.36].map((z) => (
        <mesh key={z} position={[-0.22, 0.78, z]} rotation={[0, 0, 0.3]}>
          <boxGeometry args={[0.06, 0.5, 0.06]} />
          <meshStandardMaterial
            color={GYM_PALETTE.steelDark}
            roughness={0.53}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

export function GymTurfProps() {
  const step = GYM_EQUIPMENT_ANCHORS.stepBlue;
  const mat = GYM_EQUIPMENT_ANCHORS.turfMat;
  return (
    <group name="gym-turf-props">
      {/* Unbranded blue aerobic step riser (G2 cue) */}
      <group name={step.id} position={[...step.center]}>
        <mesh position={[0, step.heightY / 2, 0]}>
          <boxGeometry args={[step.lengthX, step.heightY, step.depthZ]} />
          <meshStandardMaterial color={GYM_PALETTE.stepBlue} roughness={0.77} />
        </mesh>
        <mesh position={[0, step.heightY + 0.004, 0]}>
          <boxGeometry args={[step.lengthX - 0.04, 0.008, step.depthZ - 0.04]} />
          <meshStandardMaterial color={GYM_PALETTE.mat} roughness={0.9} />
        </mesh>
      </group>
      {/* Thin dark exercise floor mat strictly inside green turf */}
      <mesh name={mat.id} position={[mat.center[0], 0.012, mat.center[2]]}>
        <boxGeometry args={[mat.lengthX, 0.018, mat.depthZ]} />
        <meshStandardMaterial color={GYM_PALETTE.mat} roughness={0.91} />
      </mesh>
    </group>
  );
}
