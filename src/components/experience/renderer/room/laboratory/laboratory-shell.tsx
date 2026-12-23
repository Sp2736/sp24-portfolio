"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { sampleLabFanAngleRad } from "@/lib/experience/renderer/assets/laboratory-ambient";
import {
  LAB_BENCH_SPECS,
  LAB_FAN_POSITIONS,
  LAB_INSTRUCTOR_CHAIR_POS,
  LAB_INSTRUCTOR_DESK_POS,
  LAB_MENTOR_POSITION,
  LAB_PROJECTOR_POSITION,
  LAB_STATION_SLOTS,
  LAB_TUBE_X_POSITIONS,
} from "@/lib/experience/renderer/assets/laboratory-layout";
import {
  buildLaboratoryPhysicalLayout,
  LABORATORY_AC_POSITION,
  LABORATORY_ENCLOSURE_POSITION,
  LABORATORY_NOTICEBOARD_POSITION,
  LABORATORY_PALETTE,
  LABORATORY_PROFILE_SPEC,
  LABORATORY_WHITEBOARD_POSITION,
  type LaboratoryBoxSegment,
} from "@/lib/experience/renderer/room/laboratory-profile";
import {
  LabMentorFigure,
  LabSwivelChair,
  LabWorkstation,
} from "../../assets/laboratory";

export type LaboratoryShellProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const LAB_LAYOUT = buildLaboratoryPhysicalLayout(LABORATORY_PROFILE_SPEC);

function LabSegment({
  box,
  color,
  roughness = 0.88,
}: {
  box: LaboratoryBoxSegment;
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

function LabCeilingFan({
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
    rotorRef.current.rotation.y = sampleLabFanAngleRad(
      elapsedRef.current,
      reducedMotion,
    );
  });

  return (
    <group position={[...position]}>
      {/* Vertical downrod socketed into retained ceiling strip (Y: 2.88 -> 3.13) */}
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.25, 8]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.fan}
          roughness={0.61}
          metalness={0.15}
        />
      </mesh>
      <group ref={rotorRef}>
        <mesh>
          <cylinderGeometry args={[0.115, 0.105, 0.075, 14]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.fan}
            roughness={0.61}
            metalness={0.15}
          />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[1.08, 0.016, 0.115]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.fan}
              roughness={0.62}
              metalness={0.14}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Continuous grounded workstation bench bank with dark steel edge trim,
 * leg frames at regular intervals, and under-table cable tray.
 */
function LabBenchStructure({
  id,
  minX,
  maxX,
  centerZ,
  depthZ,
  topY,
  thickness,
  withSpine = false,
}: {
  id: string;
  minX: number;
  maxX: number;
  centerZ: number;
  depthZ: number;
  topY: number;
  thickness: number;
  withSpine?: boolean;
}) {
  const lenX = maxX - minX;
  const cx = (minX + maxX) / 2;
  const legXs = [minX + 0.14, cx - lenX * 0.18, cx + lenX * 0.18, maxX - 0.14];
  const legH = topY - thickness;

  return (
    <group name={id}>
      {/* Pale laminate top */}
      <mesh position={[cx, topY - thickness / 2, centerZ]} receiveShadow>
        <boxGeometry args={[lenX, thickness, depthZ]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.deskTop}
          roughness={0.62}
        />
      </mesh>
      {/* Slim dark outer edge banding (L1 aesthetic) */}
      <mesh position={[cx, topY - thickness / 2, centerZ - depthZ / 2 - 0.005]}>
        <boxGeometry args={[lenX + 0.01, thickness + 0.002, 0.01]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.deskEdge}
          roughness={0.58}
        />
      </mesh>
      <mesh position={[cx, topY - thickness / 2, centerZ + depthZ / 2 + 0.005]}>
        <boxGeometry args={[lenX + 0.01, thickness + 0.002, 0.01]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.deskEdge}
          roughness={0.58}
        />
      </mesh>
      {/* Black steel leg frames grounded strictly at Y = 0 */}
      {legXs.map((lx) => (
        <group key={lx}>
          <mesh position={[lx, legH / 2, centerZ - depthZ / 2 + 0.06]}>
            <boxGeometry args={[0.04, legH, 0.04]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.frame}
              roughness={0.48}
              metalness={0.22}
            />
          </mesh>
          <mesh position={[lx, legH / 2, centerZ + depthZ / 2 - 0.06]}>
            <boxGeometry args={[0.04, legH, 0.04]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.frame}
              roughness={0.48}
              metalness={0.22}
            />
          </mesh>
          <mesh position={[lx, 0.16, centerZ]}>
            <boxGeometry args={[0.032, 0.032, depthZ - 0.12]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.frame}
              roughness={0.5}
              metalness={0.2}
            />
          </mesh>
        </group>
      ))}
      {/* Subtle under-bench cable tray */}
      <mesh position={[cx, topY - 0.14, centerZ]}>
        <boxGeometry args={[lenX - 0.24, 0.06, withSpine ? 0.14 : 0.1]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.cable}
          roughness={0.68}
          metalness={0.15}
        />
      </mesh>
      {/* Central data/power trunk strip on island */}
      {withSpine ? (
        <mesh position={[cx, topY + 0.018, centerZ]}>
          <boxGeometry args={[lenX - 0.06, 0.036, 0.08]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.deskEdge}
            roughness={0.55}
            metalness={0.12}
          />
        </mesh>
      ) : null}
    </group>
  );
}

/**
 * Reference Environment C03: L1 primary computer laboratory cutaway.
 * Wrapped in ONE uniform isotropic root scale (0.51) mapping local
 * 8.80 x 7.50 x 3.25 m cleanly inside shared 5.20 x 4.00 x 2.75 m plinth.
 */
export function LaboratoryShell({
  ambientActive,
  reducedMotion,
}: LaboratoryShellProps) {
  const s = LABORATORY_PROFILE_SPEC.uniformScale;
  const hd = LABORATORY_PROFILE_SPEC.localDepthZ / 2;
  const wt = LABORATORY_PROFILE_SPEC.wallThickness;

  return (
    <group name="laboratory-c03-normalized" scale={[s, s, s]}>
      {/* Scoped bright cool-neutral computer lab fill */}
      <hemisphereLight args={["#F8FBFF", "#C2BEB6", 0.82]} />
      <pointLight
        position={[0, 2.9, -0.2]}
        intensity={16}
        distance={20}
        decay={1.4}
        color="#F8FAFF"
      />

      {/* Smooth pale-grey floor flush at Y = 0 */}
      {LAB_LAYOUT.floorBoxes.map((b) => (
        <LabSegment
          key={b.id}
          box={b}
          color={LABORATORY_PALETTE.floor}
          roughness={0.52}
        />
      ))}

      {/* Far window wall (Z = -3.75) with 3 apertures & dark taupe roller blinds */}
      <group name="laboratory-far-wall">
        {LAB_LAYOUT.farWallBoxes.map((b) => (
          <LabSegment key={b.id} box={b} color={LABORATORY_PALETTE.wall} />
        ))}

        {/* Pale diffused daylight backing behind windows */}
        <mesh position={[0, 1.8, -hd - 0.05]}>
          <planeGeometry
            args={[LABORATORY_PROFILE_SPEC.localLengthX - 0.4, 2.05]}
          />
          <meshBasicMaterial color={LABORATORY_PALETTE.skyOutside} />
        </mesh>

        {LAB_LAYOUT.windowBays.map((bay) => {
          const bw = bay.maxX - bay.minX;
          const bh = bay.maxY - bay.minY;
          const zRecess = -hd + wt * 0.45;
          const blindH = bh * bay.blindDropFraction;
          const blindCenterY = bay.maxY - blindH / 2;

          return (
            <group key={bay.id} name={bay.id}>
              {/* Slim dark window perimeter frame */}
              <mesh position={[bay.centerX, bay.minY, zRecess]}>
                <boxGeometry args={[bw, 0.045, 0.12]} />
                <meshStandardMaterial
                  color={LABORATORY_PALETTE.windowFrame}
                  roughness={0.56}
                  metalness={0.15}
                />
              </mesh>
              <mesh position={[bay.centerX, bay.maxY, zRecess]}>
                <boxGeometry args={[bw, 0.055, 0.12]} />
                <meshStandardMaterial
                  color={LABORATORY_PALETTE.windowFrame}
                  roughness={0.56}
                  metalness={0.15}
                />
              </mesh>
              {/* Roller blind head casing */}
              <mesh position={[bay.centerX, bay.maxY - 0.04, zRecess + 0.04]}>
                <boxGeometry args={[bw - 0.04, 0.07, 0.07]} />
                <meshStandardMaterial
                  color={LABORATORY_PALETTE.blindEdge}
                  roughness={0.75}
                />
              </mesh>
              {/* Recessed charcoal-taupe flat roller shade (L1 signature) */}
              <mesh position={[bay.centerX, blindCenterY, zRecess + 0.03]}>
                <boxGeometry args={[bw - 0.06, blindH, 0.018]} />
                <meshStandardMaterial
                  color={LABORATORY_PALETTE.blinds}
                  roughness={0.86}
                />
              </mesh>
              {/* Subtle weighted bottom rail */}
              <mesh
                position={[bay.centerX, bay.maxY - blindH, zRecess + 0.035]}
              >
                <boxGeometry args={[bw - 0.06, 0.025, 0.028]} />
                <meshStandardMaterial
                  color={LABORATORY_PALETTE.windowFrame}
                  roughness={0.6}
                />
              </mesh>
            </group>
          );
        })}

        {/* High white unbranded split AC unit */}
        <group
          name="lab-split-ac"
          position={[...LABORATORY_AC_POSITION]}
        >
          <mesh>
            <boxGeometry args={[0.92, 0.27, 0.21]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.ac}
              roughness={0.56}
            />
          </mesh>
          <mesh position={[0, -0.095, 0.088]}>
            <boxGeometry args={[0.82, 0.03, 0.048]} />
            <meshStandardMaterial color="#31302E" roughness={0.76} />
          </mesh>
        </group>
      </group>

      {/* Instructor end wall (-X) with whiteboard, navy noticeboard & dark enclosure */}
      <group name="laboratory-teaching-wall">
        {LAB_LAYOUT.teachingWallBoxes.map((b) => (
          <LabSegment key={b.id} box={b} color={LABORATORY_PALETTE.wall} />
        ))}

        {/* Inferred plain satin whiteboard */}
        <group
          name="lab-wall-whiteboard"
          position={[...LABORATORY_WHITEBOARD_POSITION]}
        >
          <mesh>
            <boxGeometry args={[0.04, 1.05, 1.66]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.boardFrame}
              roughness={0.45}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0.022, 0, 0]}>
            <boxGeometry args={[0.01, 0.97, 1.56]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.whiteboard}
              roughness={0.39}
            />
          </mesh>
          <mesh position={[0.055, -0.52, 0]}>
            <boxGeometry args={[0.065, 0.024, 1.1]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.boardFrame}
              roughness={0.48}
              metalness={0.18}
            />
          </mesh>
        </group>

        {/* Navy blue cloth noticeboard (L1 signature) */}
        <group
          name="lab-navy-noticeboard"
          position={[...LABORATORY_NOTICEBOARD_POSITION]}
        >
          <mesh>
            <boxGeometry args={[0.035, 0.78, 1.18]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.boardFrame}
              roughness={0.45}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0.02, 0, 0]}>
            <boxGeometry args={[0.012, 0.71, 1.1]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.noticeboard}
              roughness={0.91}
            />
          </mesh>
          {/* Two tiny blank pinned paper cards (no text/data) */}
          <mesh position={[0.03, 0.1, -0.26]}>
            <boxGeometry args={[0.006, 0.22, 0.16]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.paper}
              roughness={0.92}
            />
          </mesh>
          <mesh position={[0.03, -0.08, 0.22]}>
            <boxGeometry args={[0.006, 0.18, 0.2]} />
            <meshStandardMaterial color="#D8DCE0" roughness={0.9} />
          </mesh>
        </group>

        {/* Generic shallow dark wall equipment enclosure (unbranded) */}
        <mesh
          name="lab-wall-enclosure"
          position={[...LABORATORY_ENCLOSURE_POSITION]}
        >
          <boxGeometry args={[0.22, 0.4, 0.44]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.enclosure}
            roughness={0.65}
            metalness={0.12}
          />
        </mesh>
      </group>

      {/* Retained L2-informed ceiling strip & beams supporting fans, tubes, projector */}
      <group name="laboratory-ceiling-fixtures">
        {LAB_LAYOUT.ceilingBoxes.map((b) => (
          <LabSegment
            key={b.id}
            box={b}
            color={LABORATORY_PALETTE.ceiling}
            roughness={0.9}
          />
        ))}
        {LAB_FAN_POSITIONS.map((pos, idx) => (
          <LabCeilingFan
            key={idx}
            position={pos}
            ambientActive={ambientActive}
            reducedMotion={reducedMotion}
          />
        ))}
        {LAB_TUBE_X_POSITIONS.map((tx) => (
          <group key={tx} position={[tx, 3.11, -3.38]}>
            <mesh>
              <boxGeometry args={[1.15, 0.048, 0.085]} />
              <meshStandardMaterial
                color={LABORATORY_PALETTE.ceiling}
                roughness={0.55}
              />
            </mesh>
            <mesh position={[0, -0.026, 0]}>
              <boxGeometry args={[1.08, 0.015, 0.048]} />
              <meshStandardMaterial
                color={LABORATORY_PALETTE.light}
                emissive={LABORATORY_PALETTE.light}
                emissiveIntensity={1.35}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}
        {/* Ceiling-mounted white/grey projector aimed at -X teaching wall */}
        <group
          name="laboratory-projector"
          position={[...LAB_PROJECTOR_POSITION]}
        >
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.22, 8]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.boardFrame}
              roughness={0.55}
              metalness={0.2}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.31, 0.125, 0.26]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.ac}
              roughness={0.58}
            />
          </mesh>
          <mesh position={[-0.165, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.045, 12]} />
            <meshStandardMaterial
              color="#1A1D21"
              roughness={0.35}
              metalness={0.4}
            />
          </mesh>
        </group>
      </group>

      {/* 3 continuous grounded bench banks (far, near, double-sided central island) */}
      <LabBenchStructure {...LAB_BENCH_SPECS.far} />
      <LabBenchStructure {...LAB_BENCH_SPECS.near} />
      <LabBenchStructure {...LAB_BENCH_SPECS.island} withSpine />

      {/* 18 computer workstations (displays, inputs, cables, burgundy chairs, 14 actors) */}
      <group name="laboratory-workstations">
        {LAB_STATION_SLOTS.map((slot) => (
          <LabWorkstation
            key={slot.slotId}
            slot={slot}
            ambientActive={ambientActive}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>

      {/* Instructor desk, pale paper folder, empty burgundy chair & standing mentor */}
      <group name="laboratory-instructor-zone">
        <group position={[...LAB_INSTRUCTOR_DESK_POS]}>
          <mesh position={[0, 0.744, 0]}>
            <boxGeometry args={[0.6, 0.032, 1.2]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.deskTop}
              roughness={0.62}
            />
          </mesh>
          {[
            [-0.25, -0.54],
            [0.25, -0.54],
            [-0.25, 0.54],
            [0.25, 0.54],
          ].map(([lx, lz], idx) => (
            <mesh key={idx} position={[lx, 0.364, lz]}>
              <boxGeometry args={[0.038, 0.728, 0.038]} />
              <meshStandardMaterial
                color={LABORATORY_PALETTE.frame}
                roughness={0.48}
                metalness={0.22}
              />
            </mesh>
          ))}
          {/* Plain pale folder/paper */}
          <mesh position={[0.06, 0.768, 0.24]} rotation={[0, 0.14, 0]}>
            <boxGeometry args={[0.22, 0.014, 0.3]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.paper}
              roughness={0.92}
            />
          </mesh>
        </group>

        <LabSwivelChair
          name="lab-instructor-chair"
          position={LAB_INSTRUCTOR_CHAIR_POS}
          rotationY={-Math.PI / 2}
        />

        <LabMentorFigure
          position={LAB_MENTOR_POSITION}
          ambientActive={ambientActive}
          reducedMotion={reducedMotion}
        />
      </group>
    </group>
  );
}
