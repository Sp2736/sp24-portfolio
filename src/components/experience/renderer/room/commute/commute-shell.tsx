"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  buildCommutePhysicalLayout,
  COMMUTE_PALETTE,
  COMMUTE_PROFILE_SPEC,
  type CommuteBoxSegment,
} from "@/lib/experience/renderer/room/commute-profile";
import { CoachCabinRows } from "../../assets/commute/coach-cabin-rows";
import { CommuteLandscape } from "./commute-landscape";

export type CommuteShellProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const COMMUTE_LAYOUT = buildCommutePhysicalLayout(COMMUTE_PROFILE_SPEC);

function CoachSegment({
  box,
  color,
  roughness = 0.72,
  metalness = 0,
}: {
  box: CommuteBoxSegment;
  color: string;
  roughness?: number;
  metalness?: number;
}) {
  return (
    <mesh name={box.id} position={[...box.center]} receiveShadow>
      <boxGeometry args={[...box.size]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

function GoldPleatedCurtain({
  width,
  height,
  position,
  rotationY = 0,
}: {
  width: number;
  height: number;
  position: readonly [number, number, number];
  rotationY?: number;
}) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 12, 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const u = (x + width / 2) / width;
      pos.setZ(i, Math.sin(u * Math.PI * 2 * 3) * 0.024);
    }
    g.computeVertexNormals();
    return g;
  }, [height, width]);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  return (
    <group position={[...position]} rotation={[0, rotationY, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color={COMMUTE_PALETTE.curtainGold}
          roughness={0.91}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.08, 0.015]}>
        <boxGeometry args={[width * 0.92, 0.032, 0.028]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.curtainRim} roughness={0.92} />
      </mesh>
    </group>
  );
}

/**
 * Reference Environment C01: Representative 4-row cutaway Indian coach-bus
 * interior segment on the persistent SP/24 plinth.
 */
export function CommuteShell({
  ambientActive,
  reducedMotion,
}: CommuteShellProps) {
  return (
    <group name="commute-c01-shell">
      {/* Scoped warm golden-hour cabin fill so seats, headrests & figures pop crisply */}
      <hemisphereLight args={["#FFF6E2", "#B0A698", 0.78]} />
      <pointLight
        position={[0, 2.2, 0.25]}
        intensity={11}
        distance={14}
        decay={1.4}
        color="#FFE8BE"
      />

      {/* Coach grey aisle deck flush at Y = 0 */}
      {COMMUTE_LAYOUT.deckBoxes.map((b) => (
        <CoachSegment
          key={b.id}
          box={b}
          color={COMMUTE_PALETTE.deck}
          roughness={0.78}
        />
      ))}
      {/* Subtle dark nonslip deck edge trim */}
      <mesh position={[0, 0.004, COMMUTE_PROFILE_SPEC.widthZ / 2 - 0.04]}>
        <boxGeometry args={[COMMUTE_PROFILE_SPEC.lengthX, 0.008, 0.08]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.deckEdge} roughness={0.75} />
      </mesh>

      {/* Segmented far-side wall (4 real tall window apertures!) */}
      <group name="commute-far-wall">
        {COMMUTE_LAYOUT.farWallBoxes.map((b) => (
          <CoachSegment
            key={b.id}
            box={b}
            color={
              b.id.startsWith("far-pillar") || b.id === "far-upper-header"
                ? COMMUTE_PALETTE.windowFrame
                : COMMUTE_PALETTE.lowerWall
            }
            roughness={b.id.startsWith("far-pillar") ? 0.68 : 0.71}
            metalness={b.id.startsWith("far-pillar") ? 0.12 : 0}
          />
        ))}
        {/* Dark horizontal window sills */}
        {COMMUTE_LAYOUT.windowBays.map((bay) => (
          <mesh key={bay.id} position={[(bay.minX + bay.maxX) / 2, bay.minY, bay.zPlane + 0.02]}>
            <boxGeometry args={[bay.maxX - bay.minX, 0.04, 0.12]} />
            <meshStandardMaterial color={COMMUTE_PALETTE.windowSill} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Low cutaway near-side sill (keeps near-side passengers fully visible!) */}
      {COMMUTE_LAYOUT.nearWallBoxes.map((b) => (
        <CoachSegment
          key={b.id}
          box={b}
          color={COMMUTE_PALETTE.lowerWall}
          roughness={0.72}
        />
      ))}

      {/* Rear bulkhead + bright yellow gathered rear curtain */}
      {COMMUTE_LAYOUT.rearBulkheadBoxes.map((b) => (
        <CoachSegment
          key={b.id}
          box={b}
          color={COMMUTE_PALETTE.lowerWall}
          roughness={0.71}
        />
      ))}
      <GoldPleatedCurtain
        width={1.96}
        height={1.06}
        position={[-COMMUTE_PROFILE_SPEC.lengthX / 2 + 0.12, 1.44, 0]}
        rotationY={Math.PI / 2}
      />

      {/* Gathered gold curtains beside far-side window pillars */}
      {[-2.0, -1.0, 0.0, 1.0, 2.0].map((px) => (
        <GoldPleatedCurtain
          key={px}
          width={0.18}
          height={1.0}
          position={[px, 1.5, -COMMUTE_PROFILE_SPEC.widthZ / 2 + 0.12]}
        />
      ))}

      {/* Far-side cream overhead luggage rack + dark recess + overhead console */}
      <group name="commute-overhead-rack">
        {COMMUTE_LAYOUT.rackBoxes.map((b) => (
          <CoachSegment
            key={b.id}
            box={b}
            color={
              b.id === "far-rack-backing"
                ? COMMUTE_PALETTE.rackRecess
                : b.id === "far-ceiling-shoulder"
                  ? COMMUTE_PALETTE.ceilingGold
                  : COMMUTE_PALETTE.rackCream
            }
            roughness={b.id === "far-ceiling-shoulder" ? 0.74 : 0.7}
          />
        ))}
        {/* Restrained overhead dark fixture mounted beneath ceiling shoulder */}
        <mesh position={[0, COMMUTE_PROFILE_SPEC.heightY - 0.145, -COMMUTE_PROFILE_SPEC.widthZ / 2 + 0.42]}>
          <boxGeometry args={[0.42, 0.05, 0.18]} />
          <meshStandardMaterial color={COMMUTE_PALETTE.overheadConsole} roughness={0.6} metalness={0.08} />
        </mesh>
      </group>

      {/* Bounded golden-hour window vista (single coherent sky/sun + parallax) */}
      <CommuteLandscape
        ambientActive={ambientActive}
        reducedMotion={reducedMotion}
      />

      {/* 4 rows x 4 seats = 16 reusable seats + 13 posed figures + silent cues */}
      <CoachCabinRows
        ambientActive={ambientActive}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
