"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GYM_LIGHT_POSITIONS_X } from "@/lib/experience/renderer/assets/gym-layout";
import {
  buildGymPhysicalLayout,
  GYM_FLOOR_ZONES,
  GYM_PALETTE,
  GYM_PROFILE_SPEC,
  type GymBoxSegment,
} from "@/lib/experience/renderer/room/gym-profile";
import {
  AdjustableBench,
  CableStation,
  DumbbellRack,
  FlatBench,
  GymFigures,
  GymTurfProps,
  RedMachineM1,
  RedMachineM2,
} from "../../assets/gym";

export type GymShellProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const GYM_LAYOUT = buildGymPhysicalLayout(GYM_PROFILE_SPEC);

function GymSegment({
  box,
  color,
  roughness = 0.85,
}: {
  box: GymBoxSegment;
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

/**
 * Instanced alternating charcoal & slate-grey rubber square tiles (1 draw call!).
 */
function GymRubberTiles() {
  const cols = 16;
  const rows = 12;
  const tileSize = 0.565;
  const count = cols * rows;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(tileSize - 0.012, tileSize - 0.012), []);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = [GYM_PALETTE.rubberDark, GYM_PALETTE.rubberMid, GYM_PALETTE.rubberLight];

    let idx = 0;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = -4.26 + c * tileSize;
        const z = -3.2 + r * tileSize;
        dummy.position.set(x, 0.002, z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        const pick = (r + c) % 2 === 0 ? 0 : (r * 3 + c) % 7 === 0 ? 2 : 1;
        color.set(palette[pick]);
        inst.setColorAt(idx, color);
        idx += 1;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh
      ref={meshRef}
      name="gym-rubber-tiles"
      args={[geo, undefined, count]}
      receiveShadow
    >
      <meshStandardMaterial color="#ffffff" roughness={0.86} metalness={0} />
    </instancedMesh>
  );
}

/**
 * Reference Environment C06: Strictly unbranded gym cutaway with 3 floor zones
 * (rubber tiles, green turf strip, warm wood studio edge), mirror wall proxy,
 * blank amber bulkhead, cream curtains, red/black strength machines, cable rig,
 * 24-dumbbell inventory (20 racked / 4 held), and 5 anonymous figures.
 */
export function GymShell({ ambientActive, reducedMotion }: GymShellProps) {
  const s = GYM_PROFILE_SPEC.uniformScale;
  const hl = GYM_PROFILE_SPEC.localLengthX / 2;
  const hd = GYM_PROFILE_SPEC.localDepthZ / 2;
  const wt = GYM_PROFILE_SPEC.wallThickness;
  const turf = GYM_FLOOR_ZONES.turf;
  const wood = GYM_FLOOR_ZONES.wood;

  return (
    <group name="gym-c06-normalized" scale={[s, s, s]}>
      {/* Scoped bright studio lighting so all equipment & zones pop clearly */}
      <hemisphereLight args={["#FFFFFF", "#98A0A8", 0.78]} />
      <pointLight position={[0, 3.0, -0.4]} intensity={14} distance={18} decay={1.4} color="#FFF8EE" />

      {/* Dark structural deck flush at Y = 0 */}
      {GYM_LAYOUT.floorBoxes.map((b) => (
        <GymSegment
          key={b.id}
          box={b}
          color={GYM_PALETTE.floorSeam}
          roughness={0.9}
        />
      ))}

      {/* Zone 1: Alternating charcoal/slate rubber square tiles */}
      <GymRubberTiles />

      {/* Zone 2: Muted olive-green turf strip (flush +0.004 to avoid z-fighting) */}
      <mesh
        name="gym-zone-turf"
        position={[
          (turf.minX + turf.maxX) / 2,
          0.004,
          (turf.minZ + turf.maxZ) / 2,
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[turf.maxX - turf.minX, turf.maxZ - turf.minZ]} />
        <meshStandardMaterial color={GYM_PALETTE.turf} roughness={0.92} />
      </mesh>

      {/* Zone 3: Warm wood studio edge (completely empty, flush +0.004) */}
      <mesh
        name="gym-zone-wood"
        position={[
          (wood.minX + wood.maxX) / 2,
          0.004,
          (wood.minZ + wood.maxZ) / 2,
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[wood.maxX - wood.minX, wood.maxZ - wood.minZ]} />
        <meshStandardMaterial color={GYM_PALETTE.wood} roughness={0.46} />
      </mesh>

      {/* Far mirror wall (-Z): segmented cool-grey reflective proxy + blank amber bulkhead */}
      <group name="gym-mirror-wall-group">
        {GYM_LAYOUT.mirrorWallBoxes.map((b) => (
          <GymSegment key={b.id} box={b} color={GYM_PALETTE.wallNeutral} />
        ))}
        {/* Plain unlettered warm amber/timber bulkhead band (ZERO signage/text!) */}
        <mesh name="gym-amber-bulkhead" position={[0, 2.86, -hd + wt + 0.04]}>
          <boxGeometry args={[GYM_PROFILE_SPEC.localLengthX - 0.32, 0.34, 0.08]} />
          <meshStandardMaterial color={GYM_PALETTE.amberBand} roughness={0.61} />
        </mesh>
        {/* Segmented mirror proxy panels (no raytraced mirror, no fake duplicate figures) */}
        {[-3.1, -1.05, 1.0, 3.05].map((mx, idx) => (
          <group key={idx} position={[mx, 1.4, -hd + wt + 0.02]}>
            <mesh>
              <boxGeometry args={[2.0, 2.38, 0.02]} />
              <meshStandardMaterial
                color={GYM_PALETTE.mirrorFrame}
                roughness={0.51}
                metalness={0.3}
              />
            </mesh>
            <mesh position={[0, 0, 0.014]}>
              <planeGeometry args={[1.92, 2.28]} />
              <meshStandardMaterial
                color={GYM_PALETTE.mirror}
                emissive="#B8C8CE"
                emissiveIntensity={0.2}
                roughness={0.25}
                metalness={0.42}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Left end wall (-X): plain graphite piers, tall evening windows, cream curtains */}
      <group name="gym-window-wall-group">
        {GYM_LAYOUT.windowWallBoxes.map((b) => (
          <GymSegment key={b.id} box={b} color={GYM_PALETTE.wallDark} roughness={0.82} />
        ))}
        {GYM_LAYOUT.windowBays.map((bay) => {
          const bw = bay.maxZ - bay.minZ;
          const bh = bay.maxY - bay.minY;
          const cy = (bay.minY + bay.maxY) / 2;
          return (
            <group key={bay.id} name={bay.id}>
              <mesh position={[-hl - 0.04, cy, bay.centerZ]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[bw + 0.06, bh + 0.06]} />
                <meshBasicMaterial color={GYM_PALETTE.nightExterior} />
              </mesh>
              {/* Dark frame */}
              <mesh position={[-hl + wt / 2, bay.minY, bay.centerZ]}>
                <boxGeometry args={[0.12, 0.045, bw]} />
                <meshStandardMaterial color={GYM_PALETTE.windowFrame} roughness={0.52} />
              </mesh>
              {/* Cream curtains pulled aside (ZERO logos!) */}
              {[-bw / 2 + 0.14, bw / 2 - 0.14].map((cz) => (
                <mesh key={cz} position={[-hl + wt + 0.045, cy, bay.centerZ + cz]}>
                  <boxGeometry args={[0.04, bh + 0.08, 0.24]} />
                  <meshStandardMaterial color={GYM_PALETTE.curtain} roughness={0.93} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      {/* Dark recessed ceiling panel + cream beams + 6 luminous square LED downlights */}
      <group name="gym-ceiling-group">
        {GYM_LAYOUT.ceilingBoxes.map((b) => (
          <GymSegment
            key={b.id}
            box={b}
            color={b.id === "gym-ceiling-recess" ? GYM_PALETTE.ceilingDark : GYM_PALETTE.beam}
            roughness={0.82}
          />
        ))}
        {GYM_LIGHT_POSITIONS_X.map((lx) => (
          <mesh key={lx} position={[lx, 3.07, -2.72]}>
            <boxGeometry args={[0.26, 0.02, 0.26]} />
            <meshStandardMaterial
              color={GYM_PALETTE.lightEmissive}
              emissive={GYM_PALETTE.lightEmissive}
              emissiveIntensity={1.35}
            />
          </mesh>
        ))}
        {/* Simplified unbranded cassette AC unit */}
        <mesh position={[-0.2, 3.05, -2.2]}>
          <boxGeometry args={[0.62, 0.06, 0.62]} />
          <meshStandardMaterial color="#DFDDD6" roughness={0.6} />
        </mesh>
      </group>

      {/* Grounded unbranded gym equipment */}
      <DumbbellRack />
      <AdjustableBench />
      <FlatBench />
      <CableStation ambientActive={ambientActive} reducedMotion={reducedMotion} />
      <RedMachineM1 ambientActive={ambientActive} reducedMotion={reducedMotion} />
      <RedMachineM2 />
      <GymTurfProps />

      {/* 5 original anonymous gym users + 4 held single-owner dumbbells */}
      <GymFigures ambientActive={ambientActive} reducedMotion={reducedMotion} />
    </group>
  );
}
