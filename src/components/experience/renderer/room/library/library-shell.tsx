"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { sampleLibraryFanAngleRad } from "@/lib/experience/renderer/assets/library-ambient";
import {
  LIBRARY_STATIC_BOOKS_A,
  LIBRARY_STATIC_BOOKS_B,
  LIBRARY_STATIC_BOOKS_C,
} from "@/lib/experience/renderer/assets/library-books";
import {
  LIBRARY_FAN_POSITIONS,
  LIBRARY_RACKS,
  LIBRARY_TUBE_X_POSITIONS,
} from "@/lib/experience/renderer/assets/library-layout";
import {
  buildLibraryPhysicalLayout,
  LIBRARY_PALETTE,
  LIBRARY_PROFILE_SPEC,
  type LibraryBoxSegment,
} from "@/lib/experience/renderer/room/library-profile";
import {
  LibraryReaders,
  LibraryStack,
  LibraryStudyGroup,
} from "../../assets/library";

export type LibraryShellProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const LIB_LAYOUT = buildLibraryPhysicalLayout(LIBRARY_PROFILE_SPEC);
const RACK_BOOKS = {
  A: LIBRARY_STATIC_BOOKS_A,
  B: LIBRARY_STATIC_BOOKS_B,
  C: LIBRARY_STATIC_BOOKS_C,
} as const;

function LibSegment({
  box,
  color,
  roughness = 0.89,
}: {
  box: LibraryBoxSegment;
  color: string;
  roughness?: number;
}) {
  return (
    <mesh name={box.id} position={[...box.center]} receiveShadow>
      <boxGeometry args={[...box.size]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={0} />
    </mesh>
  );
}

function LibraryFan({
  position,
  ambientActive,
  reducedMotion,
}: {
  position: readonly [number, number, number];
  ambientActive: boolean;
  reducedMotion: boolean;
}) {
  const rotorRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!rotorRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    rotorRef.current.rotation.y = sampleLibraryFanAngleRad(
      elapsedRef.current,
      reducedMotion,
    );
  });

  return (
    <group position={[...position]}>
      {/* Vertical downrod socketed into retained ceiling strip/beam */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
        <meshStandardMaterial
          color={LIBRARY_PALETTE.fan}
          roughness={0.62}
          metalness={0.12}
        />
      </mesh>
      <group ref={rotorRef}>
        <mesh>
          <cylinderGeometry args={[0.11, 0.1, 0.07, 14]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.fan}
            roughness={0.62}
            metalness={0.12}
          />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[1.04, 0.015, 0.11]} />
            <meshStandardMaterial
              color={LIBRARY_PALETTE.fan}
              roughness={0.62}
              metalness={0.12}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Reference Environment C05: L1 teal-steel library stacks + owner-requested
 * round 4-seat study table with 4 laptops & 4 head-worn headphones + 4 standing
 * readers incl. single-owner 14s pick/inspect/return book cycle.
 * Wrapped in ONE uniform isotropic root scale (0.56).
 */
export function LibraryShell({
  ambientActive,
  reducedMotion,
}: LibraryShellProps) {
  const s = LIBRARY_PROFILE_SPEC.uniformScale;
  const hd = LIBRARY_PROFILE_SPEC.localDepthZ / 2;
  const wt = LIBRARY_PROFILE_SPEC.wallThickness;

  return (
    <group name="library-c05-normalized" scale={[s, s, s]}>
      {/* Scoped luminous afternoon reading-hall fill */}
      <hemisphereLight args={["#FFFCF5", "#C8C3B8", 0.8]} />
      <pointLight
        position={[0, 2.9, 0.1]}
        intensity={16}
        distance={20}
        decay={1.4}
        color="#FFFBF0"
      />

      {/* Smooth pale institutional floor flush at Y = 0 */}
      {LIB_LAYOUT.floorBoxes.map((b) => (
        <LibSegment
          key={b.id}
          box={b}
          color={LIBRARY_PALETTE.floor}
          roughness={0.48}
        />
      ))}

      {/* Retained left ivory plaster end wall (-X) */}
      <group name="library-end-wall">
        {LIB_LAYOUT.endWallBoxes.map((b) => (
          <LibSegment key={b.id} box={b} color={LIBRARY_PALETTE.wall} />
        ))}
      </group>

      {/* Far window wall (-Z) with 3 tall dark-framed gridded apertures matching L1 */}
      <group name="library-window-wall">
        {LIB_LAYOUT.windowWallBoxes.map((b) => (
          <LibSegment key={b.id} box={b} color={LIBRARY_PALETTE.wall} />
        ))}

        {/* Soft bright afternoon daylight backing */}
        <mesh position={[0, 1.65, -hd - 0.05]}>
          <planeGeometry args={[LIBRARY_PROFILE_SPEC.localLengthX - 0.4, 2.2]} />
          <meshBasicMaterial color={LIBRARY_PALETTE.skyOutside} />
        </mesh>

        {LIB_LAYOUT.windowBays.map((bay) => {
          const bw = bay.maxX - bay.minX;
          const bh = bay.maxY - bay.minY;
          const cy = (bay.minY + bay.maxY) / 2;
          const zFrame = -hd + wt / 2;

          return (
            <group key={bay.id} name={bay.id}>
              {/* Outer dark frame */}
              <mesh position={[bay.centerX, bay.minY, zFrame]}>
                <boxGeometry args={[bw, 0.045, 0.13]} />
                <meshStandardMaterial
                  color={LIBRARY_PALETTE.windowFrame}
                  roughness={0.52}
                  metalness={0.2}
                />
              </mesh>
              <mesh position={[bay.centerX, bay.maxY, zFrame]}>
                <boxGeometry args={[bw, 0.05, 0.13]} />
                <meshStandardMaterial
                  color={LIBRARY_PALETTE.windowFrame}
                  roughness={0.52}
                  metalness={0.2}
                />
              </mesh>
              {/* Vertical mullions & horizontal meeting rail */}
              {[-bw / 2 + 0.02, 0, bw / 2 - 0.02].map((mx) => (
                <mesh key={mx} position={[bay.centerX + mx, cy, zFrame]}>
                  <boxGeometry args={[0.036, bh, 0.06]} />
                  <meshStandardMaterial
                    color={LIBRARY_PALETTE.windowFrame}
                    roughness={0.52}
                    metalness={0.2}
                  />
                </mesh>
              ))}
              <mesh position={[bay.centerX, bay.minY + bh * 0.28, zFrame]}>
                <boxGeometry args={[bw, 0.038, 0.06]} />
                <meshStandardMaterial
                  color={LIBRARY_PALETTE.windowFrame}
                  roughness={0.52}
                  metalness={0.2}
                />
              </mesh>
              {/* Upper diffused glazing & lower subtle frosted pane (L1 signature!) */}
              <mesh position={[bay.centerX, bay.minY + bh * 0.64, zFrame - 0.03]}>
                <planeGeometry args={[bw - 0.05, bh * 0.72]} />
                <meshStandardMaterial
                  color={LIBRARY_PALETTE.glass}
                  roughness={0.19}
                  transparent
                  opacity={0.28}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[bay.centerX, bay.minY + bh * 0.14, zFrame - 0.03]}>
                <planeGeometry args={[bw - 0.05, bh * 0.28]} />
                <meshStandardMaterial
                  color={LIBRARY_PALETTE.glassFrostedLower}
                  roughness={0.55}
                  transparent
                  opacity={0.55}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Retained ceiling strip & stub beam carrying 2 white fans & 4 linear lamps */}
      <group name="library-ceiling-fixtures">
        {LIB_LAYOUT.ceilingBoxes.map((b) => (
          <LibSegment
            key={b.id}
            box={b}
            color={LIBRARY_PALETTE.ceiling}
            roughness={0.92}
          />
        ))}
        {LIBRARY_FAN_POSITIONS.map((pos, idx) => (
          <LibraryFan
            key={idx}
            position={pos}
            ambientActive={ambientActive}
            reducedMotion={reducedMotion}
          />
        ))}
        {LIBRARY_TUBE_X_POSITIONS.map((tx) => (
          <group key={tx} position={[tx, 3.06, -3.05]}>
            <mesh>
              <boxGeometry args={[1.15, 0.048, 0.088]} />
              <meshStandardMaterial color={LIBRARY_PALETTE.ceiling} roughness={0.58} />
            </mesh>
            <mesh position={[0, -0.026, 0]}>
              <boxGeometry args={[1.08, 0.015, 0.048]} />
              <meshStandardMaterial
                color={LIBRARY_PALETTE.light}
                emissive={LIBRARY_PALETTE.light}
                emissiveIntensity={1.35}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3 muted teal-grey steel book racks (A, B full 5-tier; C short cutaway 4-tier) */}
      <group name="library-racks">
        {LIBRARY_RACKS.map((rack) => (
          <LibraryStack
            key={rack.id}
            rack={rack}
            books={RACK_BOOKS[rack.id]}
          />
        ))}
      </group>

      {/* 4 standing readers + single-owner animated `lib-pick-a` + held `lib-reader-open` */}
      <LibraryReaders
        ambientActive={ambientActive}
        reducedMotion={reducedMotion}
      />

      {/* Owner-requested round 4-seat study table with 4 laptops & 4 headphones */}
      <LibraryStudyGroup />
    </group>
  );
}
