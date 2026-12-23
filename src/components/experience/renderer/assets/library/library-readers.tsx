"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { sampleBookPickState } from "@/lib/experience/renderer/assets/library-ambient";
import {
  LIB_PICK_BOOK_A,
  LIB_READER_OPEN_BOOK,
} from "@/lib/experience/renderer/assets/library-books";
import { LIBRARY_STANDING_ANCHORS } from "@/lib/experience/renderer/assets/library-layout";
import { LIBRARY_STANDING_READERS } from "@/lib/experience/renderer/assets/library-people";
import { LIBRARY_PALETTE } from "@/lib/experience/renderer/room/library-profile";

export type LibraryReadersProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * 4 anonymous standing readers browsing/reading/inspecting along racks,
 * including the SINGLE authoritative animated volume `lib-pick-a` synchronized
 * with P1's arm reach (zero duplicate book instance!) and P3's open held volume
 * `lib-reader-open` (vacant reserved slot on Stack B!).
 */
export function LibraryReaders({
  ambientActive,
  reducedMotion,
}: LibraryReadersProps) {
  const pickBookRef = useRef<THREE.Mesh | null>(null);
  const p1ArmRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    const sample = sampleBookPickState(elapsedRef.current, reducedMotion);
    if (pickBookRef.current) {
      pickBookRef.current.position.set(
        sample.bookCenter[0],
        sample.bookCenter[1],
        sample.bookCenter[2],
      );
      pickBookRef.current.rotation.set(sample.bookRotX, 0, 0);
    }
    if (p1ArmRef.current) {
      p1ArmRef.current.rotation.x = sample.armReachRad;
    }
  });

  const initialSample = sampleBookPickState(0, true);

  return (
    <group name="library-standing-readers">
      {/* SINGLE authoritative dynamic book `lib-pick-a` (excluded from static batch!) */}
      <mesh
        ref={pickBookRef}
        name="lib-pick-a"
        position={[...initialSample.bookCenter]}
      >
        <boxGeometry
          args={[
            LIB_PICK_BOOK_A.width,
            LIB_PICK_BOOK_A.height,
            LIB_PICK_BOOK_A.depth,
          ]}
        />
        <meshStandardMaterial color={LIB_PICK_BOOK_A.color} roughness={0.84} />
      </mesh>

      {LIBRARY_STANDING_ANCHORS.map((anchor, idx) => {
        const reader = LIBRARY_STANDING_READERS[idx];
        const isP1 = anchor.readerId === "P1";
        const isP3 = anchor.readerId === "P3";

        return (
          <group
            key={anchor.readerId}
            name={reader.actorId}
            position={[...anchor.position]}
            rotation={[0, anchor.yawRad, 0]}
          >
            {/* Grounded legs & shoes (Y = 0) */}
            {[-0.085, 0.085].map((x) => (
              <group key={x} position={[x, 0.44, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.052, 0.044, 0.82, 8]} />
                  <meshStandardMaterial color={reader.trouserColor} roughness={0.86} />
                </mesh>
                <mesh position={[0, -0.41, -0.05]}>
                  <boxGeometry args={[0.088, 0.06, 0.19]} />
                  <meshStandardMaterial color="#1F2224" roughness={0.82} />
                </mesh>
              </group>
            ))}

            {/* Torso */}
            <mesh position={[0, 1.12, 0]}>
              <boxGeometry args={[0.33, 0.54, 0.2]} />
              <meshStandardMaterial color={reader.shirtColor} roughness={0.86} />
            </mesh>

            {/* Left arm */}
            <mesh
              position={[-0.2, 1.14, isP3 ? -0.14 : 0]}
              rotation={[isP3 ? 0.95 : 0.12, 0, 0]}
            >
              <cylinderGeometry args={[0.036, 0.032, 0.44, 8]} />
              <meshStandardMaterial color={reader.shirtColor} roughness={0.86} />
            </mesh>

            {/* Right arm (animated reach for P1, open-book hold for P3) */}
            {isP1 ? (
              <group ref={p1ArmRef} position={[0.2, 1.32, 0]}>
                <mesh position={[0, -0.2, 0]}>
                  <cylinderGeometry args={[0.036, 0.032, 0.44, 8]} />
                  <meshStandardMaterial color={reader.shirtColor} roughness={0.86} />
                </mesh>
              </group>
            ) : (
              <mesh
                position={[0.2, 1.14, isP3 ? -0.14 : anchor.readerId === "P2" ? -0.12 : 0]}
                rotation={[isP3 ? 0.95 : anchor.readerId === "P2" ? 0.85 : 0.22, 0, 0]}
              >
                <cylinderGeometry args={[0.036, 0.032, 0.44, 8]} />
                <meshStandardMaterial color={reader.shirtColor} roughness={0.86} />
              </mesh>
            )}

            {/* Open held book `lib-reader-open` for P3 (source slot on Stack B is vacant!) */}
            {isP3 ? (
              <group
                name="lib-reader-open"
                position={[0, 1.18, -0.28]}
                rotation={[0.45, 0, 0]}
              >
                <mesh>
                  <boxGeometry args={[0.28, 0.018, 0.2]} />
                  <meshStandardMaterial
                    color={LIB_READER_OPEN_BOOK.color}
                    roughness={0.84}
                  />
                </mesh>
                <mesh position={[0, 0.012, 0]}>
                  <boxGeometry args={[0.255, 0.012, 0.18]} />
                  <meshStandardMaterial
                    color={LIBRARY_PALETTE.page}
                    roughness={0.9}
                  />
                </mesh>
              </group>
            ) : null}

            {/* Head & hair */}
            <group position={[0, 1.54, 0]} rotation={[isP3 ? 0.28 : 0.06, 0, 0]}>
              <mesh>
                <sphereGeometry args={[0.11, 12, 10]} />
                <meshStandardMaterial color={reader.skinColor} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.048, 0.014]}>
                <sphereGeometry
                  args={[0.113, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]}
                />
                <meshStandardMaterial color={reader.hairColor} roughness={0.9} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
