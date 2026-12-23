"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { LibraryBookInstance } from "@/lib/experience/renderer/assets/library-books";
import type { LibraryRackSpec } from "@/lib/experience/renderer/assets/library-layout";
import { LIBRARY_PALETTE } from "@/lib/experience/renderer/room/library-profile";

export type LibraryStackProps = {
  rack: LibraryRackSpec;
  books: readonly LibraryBookInstance[];
};

/**
 * Muted teal-grey painted steel open library book stack matching L1 photo:
 * - Slender square corner/mid uprights + vertical end-frame bars
 * - Double-sided shelf tiers with central spine divider
 * - Small blank off-white end label card (zero copied text/logo)
 * - Hundreds of deterministic varied volumes batched in ONE InstancedMesh!
 */
export function LibraryStack({ rack, books }: LibraryStackProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const count = books.length;

  const bookGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useEffect(() => {
    return () => {
      bookGeo.dispose();
    };
  }, [bookGeo]);

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < count; i += 1) {
      const b = books[i];
      dummy.position.set(b.x, b.y + b.height / 2, b.z);
      dummy.rotation.set(0, 0, b.tiltZ);
      dummy.scale.set(b.width, b.height, b.depth);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      color.set(b.color);
      inst.setColorAt(i, color);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, [books, count]);

  const halfL = rack.lengthX / 2;
  const halfD = rack.depthZ / 2;
  const uprightXs = [-halfL + 0.02, 0, halfL - 0.02];
  const boardThickness = 0.028;

  return (
    <group
      name={`library-rack-${rack.id}`}
      position={[rack.centerX, 0, rack.centerZ]}
    >
      {/* Vertical corner & center teal steel uprights grounded at Y = 0 */}
      {uprightXs.map((ux) =>
        [-halfD + 0.02, halfD - 0.02].map((uz) => (
          <mesh key={`${ux}-${uz}`} position={[ux, rack.heightY / 2, uz]}>
            <boxGeometry args={[0.04, rack.heightY, 0.04]} />
            <meshStandardMaterial
              color={LIBRARY_PALETTE.rackUpright}
              roughness={0.52}
              metalness={0.23}
            />
          </mesh>
        )),
      )}

      {/* Vertical end-frame bars (signature L1 open-cage steel end!) */}
      {[-halfL + 0.02, halfL - 0.02].map((ex) =>
        [-0.1, 0, 0.1].map((ez) => (
          <mesh key={`${ex}-${ez}`} position={[ex, rack.heightY / 2, ez]}>
            <boxGeometry args={[0.018, rack.heightY - 0.08, 0.018]} />
            <meshStandardMaterial
              color={LIBRARY_PALETTE.rackEdge}
              roughness={0.54}
              metalness={0.2}
            />
          </mesh>
        )),
      )}

      {/* Top cap rails */}
      {[-halfD + 0.02, halfD - 0.02].map((uz) => (
        <mesh key={uz} position={[0, rack.heightY - 0.018, uz]}>
          <boxGeometry args={[rack.lengthX, 0.036, 0.036]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.rackUpright}
            roughness={0.52}
            metalness={0.23}
          />
        </mesh>
      ))}
      {[-halfL + 0.02, halfL - 0.02].map((ux) => (
        <mesh key={ux} position={[ux, rack.heightY - 0.018, 0]}>
          <boxGeometry args={[0.04, 0.036, rack.depthZ]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.rackUpright}
            roughness={0.52}
            metalness={0.23}
          />
        </mesh>
      ))}

      {/* Central vertical divider plate separating double-sided book faces */}
      <mesh position={[0, rack.heightY / 2 - 0.04, 0]}>
        <boxGeometry args={[rack.lengthX - 0.08, rack.heightY - 0.16, 0.016]} />
        <meshStandardMaterial
          color={LIBRARY_PALETTE.rackShadow}
          roughness={0.62}
          metalness={0.14}
        />
      </mesh>

      {/* Shelf boards with muted teal front edges */}
      {rack.shelfTopYs.map((sy) => (
        <group key={sy} position={[0, sy - boardThickness / 2, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[rack.lengthX - 0.04, boardThickness, rack.depthZ - 0.02]} />
            <meshStandardMaterial
              color={LIBRARY_PALETTE.shelfBoard}
              roughness={0.68}
              metalness={0.1}
            />
          </mesh>
          {[-halfD + 0.01, halfD - 0.01].map((ez) => (
            <mesh key={ez} position={[0, 0, ez]}>
              <boxGeometry args={[rack.lengthX - 0.02, boardThickness + 0.008, 0.018]} />
              <meshStandardMaterial
                color={LIBRARY_PALETTE.rackEdge}
                roughness={0.52}
                metalness={0.2}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Blank end-mounted generic label card (+X aisle end, zero copied text/logo) */}
      <group position={[halfL + 0.008, rack.heightY - 0.42, 0]}>
        <mesh>
          <boxGeometry args={[0.014, 0.3, 0.22]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.rackShadow}
            roughness={0.58}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0.009, 0, 0]}>
          <boxGeometry args={[0.006, 0.25, 0.17]} />
          <meshStandardMaterial color={LIBRARY_PALETTE.label} roughness={0.85} />
        </mesh>
      </group>

      {/* Single InstancedMesh draw call for all static packed books on this rack */}
      {count > 0 ? (
        <instancedMesh
          ref={meshRef}
          name={`library-books-${rack.id}`}
          args={[bookGeo, undefined, count]}
        >
          <meshStandardMaterial color="#ffffff" roughness={0.86} metalness={0} />
        </instancedMesh>
      ) : null}
    </group>
  );
}
