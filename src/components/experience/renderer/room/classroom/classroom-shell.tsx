"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sampleFanAngleRad } from "@/lib/experience/renderer/assets/classroom-ambient";
import {
  CLASSROOM_FAN_POSITIONS,
  CLASSROOM_LECTERN_POSITION,
  CLASSROOM_LECTURER_POSITION,
  CLASSROOM_STATIONS,
} from "@/lib/experience/renderer/assets/classroom-layout";
import {
  buildClassroomPhysicalLayout,
  CLASSROOM_PALETTE,
  CLASSROOM_PROFILE_SPEC,
  type ClassroomBoxSegment,
} from "@/lib/experience/renderer/room/classroom-profile";
import {
  ClassroomLecturer,
  ClassroomStation,
} from "../../assets/classroom";

export type ClassroomShellProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const CLASSROOM_LAYOUT = buildClassroomPhysicalLayout(CLASSROOM_PROFILE_SPEC);

function ClassroomSegment({
  box,
  color,
  roughness = 0.9,
}: {
  box: ClassroomBoxSegment;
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

function BrownPleatedCurtain({
  width,
  height,
  position,
}: {
  width: number;
  height: number;
  position: readonly [number, number, number];
}) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 18, 3);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const u = (x + width / 2) / width;
      pos.setZ(i, Math.sin(u * Math.PI * 2 * 4) * 0.024);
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
    <mesh geometry={geo} position={[...position]}>
      <meshStandardMaterial
        color={CLASSROOM_PALETTE.curtainBase}
        roughness={0.94}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function CeilingFanUnit({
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
    rotorRef.current.rotation.y = sampleFanAngleRad(elapsedRef.current, reducedMotion);
  });

  return (
    <group position={[...position]}>
      {/* Vertical downrod connected to ceiling strip above (Y: 2.93 -> 3.18) */}
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.25, 8]} />
        <meshStandardMaterial color={CLASSROOM_PALETTE.fan} roughness={0.62} metalness={0.12} />
      </mesh>
      <group ref={rotorRef}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.11, 0.08, 14]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.fan} roughness={0.62} metalness={0.12} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[1.08, 0.016, 0.12]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.fan} roughness={0.64} metalness={0.1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Reference Environment C02: Photo-A led college classroom cutaway with
 * inferred Photo-C teaching wall. Wrapped in ONE uniform isotropic root scale
 * (0.64) mapping local 7.80 x 6.00 x 3.30m cleanly inside shared 5.20 x 4.00m plinth.
 */
export function ClassroomShell({
  ambientActive,
  reducedMotion,
}: ClassroomShellProps) {
  const s = CLASSROOM_PROFILE_SPEC.uniformScale;
  const hl = CLASSROOM_PROFILE_SPEC.localLengthX / 2;
  const hd = CLASSROOM_PROFILE_SPEC.localDepthZ / 2;
  const wt = CLASSROOM_PROFILE_SPEC.wallThickness;

  return (
    <group name="classroom-c02-normalized" scale={[s, s, s]}>
      {/* Scoped bright daylight + fluorescent classroom fill */}
      <hemisphereLight args={["#FFFFFF", "#C0BCB2", 0.78]} />
      <pointLight
        position={[0.2, 2.9, -0.3]}
        intensity={16}
        distance={20}
        decay={1.4}
        color="#FFFDF5"
      />

      {/* Smooth olive-grey classroom floor flush at Y = 0 */}
      {CLASSROOM_LAYOUT.floorBoxes.map((b) => (
        <ClassroomSegment
          key={b.id}
          box={b}
          color={CLASSROOM_PALETTE.floor}
          roughness={0.6}
        />
      ))}

      {/* Far window wall (Z = -3.00) with 3 real tall gridded apertures */}
      <group name="classroom-far-wall">
        {CLASSROOM_LAYOUT.farWallBoxes.map((b) => (
          <ClassroomSegment key={b.id} box={b} color={CLASSROOM_PALETTE.wall} />
        ))}

        {/* Pale generic daylight sky backing behind windows */}
        <mesh position={[0, 1.8, -hd - 0.05]}>
          <planeGeometry args={[CLASSROOM_PROFILE_SPEC.localLengthX - 0.4, 2.1]} />
          <meshBasicMaterial color={CLASSROOM_PALETTE.skyOutside} />
        </mesh>

        {/* Window bays: dark frames, mullions, horizontal bars, cool glass, brown curtains */}
        {CLASSROOM_LAYOUT.windowBays.map((bay) => {
          const bw = bay.maxX - bay.minX;
          const bh = bay.maxY - bay.minY;
          const cy = (bay.minY + bay.maxY) / 2;
          const zFrame = -hd + wt / 2;
          const curtainW = bw * (1 - bay.openFraction) * 0.52;
          return (
            <group key={bay.id}>
              {/* Outer dark frame bars */}
              <mesh position={[bay.centerX, bay.minY, zFrame]}>
                <boxGeometry args={[bw, 0.05, 0.14]} />
                <meshStandardMaterial color={CLASSROOM_PALETTE.windowFrame} roughness={0.48} metalness={0.15} />
              </mesh>
              <mesh position={[bay.centerX, bay.maxY, zFrame]}>
                <boxGeometry args={[bw, 0.05, 0.14]} />
                <meshStandardMaterial color={CLASSROOM_PALETTE.windowFrame} roughness={0.48} metalness={0.15} />
              </mesh>
              {/* Mullions & horizontal grille bars */}
              {[-bw / 6, bw / 6].map((mx) => (
                <mesh key={mx} position={[bay.centerX + mx, cy, zFrame]}>
                  <boxGeometry args={[0.035, bh, 0.05]} />
                  <meshStandardMaterial color={CLASSROOM_PALETTE.windowBar} roughness={0.55} metalness={0.15} />
                </mesh>
              ))}
              {[-bh * 0.25, 0, bh * 0.25].map((my) => (
                <mesh key={my} position={[bay.centerX, cy + my, zFrame]}>
                  <boxGeometry args={[bw, 0.025, 0.04]} />
                  <meshStandardMaterial color={CLASSROOM_PALETTE.windowBar} roughness={0.55} metalness={0.15} />
                </mesh>
              ))}
              {/* Subtle cool glazing tint */}
              <mesh position={[bay.centerX, cy, zFrame - 0.04]}>
                <planeGeometry args={[bw - 0.06, bh - 0.06]} />
                <meshStandardMaterial
                  color={CLASSROOM_PALETTE.glass}
                  roughness={0.18}
                  transparent
                  opacity={0.28}
                  depthWrite={false}
                />
              </mesh>
              {/* Dark metallic curtain rod above bay */}
              <mesh position={[bay.centerX, CLASSROOM_PROFILE_SPEC.curtainRailY, -hd + wt + 0.04]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.018, 0.018, bw + 0.2, 8]} />
                <meshStandardMaterial color={CLASSROOM_PALETTE.rod} roughness={0.38} metalness={0.48} />
              </mesh>
              {/* Deep burgundy-brown pleated curtains kept strictly at Y >= 0.85 above desks */}
              <BrownPleatedCurtain
                width={curtainW}
                height={2.02}
                position={[bay.minX + curtainW / 2, 1.89, -hd + wt + 0.02]}
              />
              <BrownPleatedCurtain
                width={curtainW}
                height={2.02}
                position={[bay.maxX - curtainW / 2, 1.89, -hd + wt + 0.02]}
              />
            </group>
          );
        })}

        {/* Two unbranded off-white split AC units on solid far wall zones */}
        {[-3.12, 3.28].map((ax) => (
          <group key={ax} position={[ax, 2.96, -hd + wt + 0.105]}>
            <mesh>
              <boxGeometry args={[0.9, 0.28, 0.21]} />
              <meshStandardMaterial color={CLASSROOM_PALETTE.ac} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.1, 0.085]}>
              <boxGeometry args={[0.8, 0.032, 0.05]} />
              <meshStandardMaterial color="#302D2A" roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Teaching wall (-X) — inferred Photo-C style */}
      <group name="classroom-teaching-wall">
        {CLASSROOM_LAYOUT.teachingWallBoxes.map((b) => (
          <ClassroomSegment key={b.id} box={b} color={CLASSROOM_PALETTE.wall} />
        ))}

        {/* Broad plain satin whiteboard with slim dark frame & tray */}
        <group position={[-hl + wt + 0.025, 1.68, -0.25]}>
          <mesh>
            <boxGeometry args={[0.04, 1.18, 2.54]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.boardEdge} roughness={0.43} metalness={0.25} />
          </mesh>
          <mesh position={[0.022, 0, 0]}>
            <boxGeometry args={[0.01, 1.1, 2.44]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.whiteboard} roughness={0.38} />
          </mesh>
          <mesh position={[0.055, -0.58, 0]}>
            <boxGeometry args={[0.07, 0.025, 1.4]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.boardEdge} roughness={0.45} metalness={0.25} />
          </mesh>
        </group>

        {/* Central overhead rolled projection screen casing (mostly retracted) */}
        <mesh position={[-hl + wt + 0.09, 2.58, -0.25]}>
          <boxGeometry args={[0.1, 0.1, 2.1]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.screen} roughness={0.7} />
        </mesh>

        {/* Light-timber instructor lectern/table (Photo C cue) */}
        <group name="classroom-lectern" position={[...CLASSROOM_LECTERN_POSITION]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.58, 0.8, 1.2]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.lectern} roughness={0.66} />
          </mesh>
          {/* Closed neutral dark laptop on top */}
          <mesh position={[0.04, 0.815, -0.1]}>
            <boxGeometry args={[0.26, 0.024, 0.36]} />
            <meshStandardMaterial color="#2A2E33" roughness={0.5} metalness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Narrow retained ceiling strip & beams supporting fans, tubes & projector */}
      <group name="classroom-ceiling-fixtures">
        {CLASSROOM_LAYOUT.ceilingBoxes.map((b) => (
          <ClassroomSegment key={b.id} box={b} color={CLASSROOM_PALETTE.ceiling} roughness={0.91} />
        ))}

        {/* 3 slow-turning muted grey-brown ceiling fans */}
        {CLASSROOM_FAN_POSITIONS.map((pos, idx) => (
          <CeilingFanUnit
            key={idx}
            position={pos}
            ambientActive={ambientActive}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* 4 slim linear fluorescent-style tube fittings (clear of fan downrods) */}
        {[-2.2, -0.4, 1.4, 3.0].map((tx) => (
          <group key={tx} position={[tx, 3.16, -2.52]}>
            <mesh>
              <boxGeometry args={[1.15, 0.05, 0.09]} />
              <meshStandardMaterial color={CLASSROOM_PALETTE.tubeHousing} roughness={0.54} metalness={0.1} />
            </mesh>
            <mesh position={[0, -0.028, 0]}>
              <boxGeometry args={[1.08, 0.016, 0.05]} />
              <meshStandardMaterial
                color={CLASSROOM_PALETTE.tubeEmissive}
                emissive={CLASSROOM_PALETTE.tubeEmissive}
                emissiveIntensity={1.35}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}

        {/* Compact dark ceiling-mounted projector aimed at -X teaching wall */}
        <group name="classroom-projector" position={[0.18, 2.96, 0.0]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.24, 8]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.projector} roughness={0.6} metalness={0.2} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.32, 0.13, 0.27]} />
            <meshStandardMaterial color={CLASSROOM_PALETTE.projector} roughness={0.63} metalness={0.1} />
          </mesh>
          <mesh position={[-0.17, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.042, 0.042, 0.05, 12]} />
            <meshStandardMaterial color="#181B20" roughness={0.35} metalness={0.4} />
          </mesh>
        </group>
      </group>

      {/* 12 two-person writing stations (24 chairs, 20 anonymous students) */}
      <group name="classroom-stations">
        {CLASSROOM_STATIONS.map((station) => (
          <ClassroomStation
            key={station.stationId}
            station={station}
            ambientActive={ambientActive}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>

      {/* 1 anonymous standing lecturer facing +X */}
      <ClassroomLecturer
        position={CLASSROOM_LECTURER_POSITION}
        ambientActive={ambientActive}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
