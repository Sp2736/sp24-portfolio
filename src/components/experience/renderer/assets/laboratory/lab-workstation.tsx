"use client";

import type { LabStationSlot } from "@/lib/experience/renderer/assets/laboratory-layout";
import { getLabStudentBySlotId } from "@/lib/experience/renderer/assets/laboratory-people";
import {
  getLabScreenVariant,
  type LabScreenVariant,
} from "@/lib/experience/renderer/assets/laboratory-screens";
import { LABORATORY_PALETTE } from "@/lib/experience/renderer/room/laboratory-profile";
import { LabSwivelChair } from "./lab-swivel-chair";
import { LabStudentFigure } from "./lab-worker";

export type LabWorkstationProps = {
  slot: LabStationSlot;
  ambientActive: boolean;
  reducedMotion: boolean;
};

/**
 * Original anonymous layered procedural screen artwork (zero external textures,
 * zero readable code/secrets/logos, zero reload blackout risk under demand mode).
 */
function LabScreenSurface({ variant }: { variant: LabScreenVariant }) {
  if (variant === "inactive") {
    return (
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.45, 0.27]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.monitorGlass}
          roughness={0.28}
        />
      </mesh>
    );
  }

  if (variant === "light-docs") {
    return (
      <group position={[0, 0, 0.02]}>
        <mesh>
          <planeGeometry args={[0.45, 0.27]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.screenLight}
            emissive={LABORATORY_PALETTE.screenLight}
            emissiveIntensity={0.22}
            roughness={0.78}
          />
        </mesh>
        {[0.08, 0.03, -0.02, -0.07].map((y, idx) => (
          <mesh key={y} position={[-0.04, y, 0.002]}>
            <planeGeometry args={[idx % 2 === 0 ? 0.3 : 0.22, 0.016]} />
            <meshBasicMaterial color="#9BA6A2" />
          </mesh>
        ))}
      </group>
    );
  }

  if (variant === "abstract-chart") {
    return (
      <group position={[0, 0, 0.02]}>
        <mesh>
          <planeGeometry args={[0.45, 0.27]} />
          <meshStandardMaterial
            color="#202830"
            emissive="#253442"
            emissiveIntensity={0.24}
            roughness={0.76}
          />
        </mesh>
        {[-0.14, -0.06, 0.02, 0.1].map((x, idx) => {
          const h = [0.06, 0.12, 0.09, 0.16][idx];
          return (
            <mesh key={x} position={[x, -0.09 + h / 2, 0.002]}>
              <planeGeometry args={[0.046, h]} />
              <meshBasicMaterial color={idx === 3 ? "#7BA2A4" : "#51707B"} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (variant === "paired-panes") {
    return (
      <group position={[0, 0, 0.02]}>
        <mesh>
          <planeGeometry args={[0.45, 0.27]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.screenDark}
            emissive="#22303C"
            emissiveIntensity={0.24}
            roughness={0.78}
          />
        </mesh>
        <mesh position={[-0.11, 0, 0.002]}>
          <planeGeometry args={[0.19, 0.22]} />
          <meshBasicMaterial color="#30414F" />
        </mesh>
        <mesh position={[0.11, 0, 0.002]}>
          <planeGeometry args={[0.19, 0.22]} />
          <meshBasicMaterial color="#2B3942" />
        </mesh>
        {[0.06, 0.01, -0.04].map((y) => (
          <mesh key={y} position={[-0.11, y, 0.004]}>
            <planeGeometry args={[0.13, 0.012]} />
            <meshBasicMaterial color="#7B9EAE" />
          </mesh>
        ))}
        {[0.05, 0.0, -0.05].map((y) => (
          <mesh key={y} position={[0.11, y, 0.004]}>
            <planeGeometry args={[0.12, 0.012]} />
            <meshBasicMaterial color="#769A87" />
          </mesh>
        ))}
      </group>
    );
  }

  // dark-editor default
  return (
    <group position={[0, 0, 0.02]}>
      <mesh>
        <planeGeometry args={[0.45, 0.27]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.screenDark}
          emissive="#1D2A36"
          emissiveIntensity={0.25}
          roughness={0.78}
        />
      </mesh>
      {/* Narrow sidebar block */}
      <mesh position={[-0.17, 0, 0.002]}>
        <planeGeometry args={[0.08, 0.25]} />
        <meshBasicMaterial color="#182028" />
      </mesh>
      {/* Abstract horizontal muted syntax bars (no readable code!) */}
      {[
        { y: 0.08, w: 0.2, c: "#6A96AD" },
        { y: 0.04, w: 0.26, c: "#7B9884" },
        { y: 0.0, w: 0.16, c: "#8E9CA6" },
        { y: -0.04, w: 0.24, c: "#698E9E" },
        { y: -0.08, w: 0.14, c: "#7C9B8A" },
      ].map((bar) => (
        <mesh
          key={bar.y}
          position={[-0.1 + bar.w / 2, bar.y, 0.002]}
        >
          <planeGeometry args={[bar.w, 0.013]} />
          <meshBasicMaterial color={bar.c} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * One complete L1 workstation slot:
 * - Unbranded black 16:9 flat monitor on grounded pedestal stand
 * - Original procedural screen surface facing seated actor (+Z local)
 * - Dark keyboard, mouse, subtle rear cable to tray
 * - Optional notebook/pen for notetaking ("N") seats
 * - Matching burgundy swivel chair + optional seated anonymous student
 */
export function LabWorkstation({
  slot,
  ambientActive,
  reducedMotion,
}: LabWorkstationProps) {
  const screenVariant = getLabScreenVariant(slot.slotId);
  const student = getLabStudentBySlotId(slot.slotId);

  return (
    <group
      name={`lab-slot-${slot.slotId}`}
      position={[...slot.deskCenter]}
      rotation={[0, slot.yawRad, 0]}
    >
      {/* Unbranded black monitor assembly (grounded on desktop Y = 0.75) */}
      <group name={`lab-monitor-${slot.slotId}`} position={[0, 0.75, -0.16]}>
        {/* Pedestal foot */}
        <mesh position={[0, 0.008, 0]}>
          <boxGeometry args={[0.2, 0.016, 0.15]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.monitorCase}
            roughness={0.58}
          />
        </mesh>
        {/* Stand neck */}
        <mesh position={[0, 0.11, -0.03]}>
          <boxGeometry args={[0.048, 0.2, 0.026]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.monitorCase}
            roughness={0.58}
          />
        </mesh>
        {/* Display housing (bottom Y = 0.87, top Y = 1.17 local room) */}
        <group position={[0, 0.27, 0.0]} rotation={[-0.06, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.48, 0.3, 0.036]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.monitorCase}
              roughness={0.59}
            />
          </mesh>
          <LabScreenSurface variant={screenVariant} />
        </group>
        {/* Short restrained dark cable segment down behind stand */}
        <mesh position={[0, 0.08, -0.095]} rotation={[0.42, 0, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.2, 6]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.cable}
            roughness={0.65}
          />
        </mesh>
      </group>

      {/* Dark keyboard slab facing actor */}
      <group position={[-0.04, 0.759, 0.18]}>
        <mesh>
          <boxGeometry args={[0.42, 0.018, 0.14]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.keyboard}
            roughness={0.68}
          />
        </mesh>
        {/* Subtle key-grid inset plane */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.38, 0.1]} />
          <meshStandardMaterial color="#1E2022" roughness={0.78} />
        </mesh>
      </group>

      {/* Dark low-profile mouse */}
      <mesh position={[0.26, 0.761, 0.18]} scale={[0.9, 0.55, 1.3]}>
        <sphereGeometry args={[0.032, 10, 8]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.mouse}
          roughness={0.56}
        />
      </mesh>

      {/* Sparse notebook + pen for notetaking seats */}
      {student?.activity === "N" ? (
        <group position={[-0.36, 0.757, 0.16]}>
          <mesh>
            <boxGeometry args={[0.2, 0.014, 0.26]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.paper}
              roughness={0.92}
            />
          </mesh>
          <mesh position={[0.03, 0.012, 0.07]} rotation={[0, 0.35, Math.PI / 2]}>
            <cylinderGeometry args={[0.005, 0.005, 0.13, 6]} />
            <meshStandardMaterial color="#344B63" roughness={0.55} />
          </mesh>
        </group>
      ) : null}

      {/* Matching signature burgundy rolling chair (offset +0.68 local Z toward actor) */}
      <group position={[0, 0, slot.bankId === "F" || slot.bankId === "N" ? 0.68 : 0.67]}>
        <LabSwivelChair name={`lab-chair-${slot.slotId}`} />
        {student ? (
          <LabStudentFigure
            spec={student}
            ambientActive={ambientActive}
            reducedMotion={reducedMotion}
          />
        ) : null}
      </group>
    </group>
  );
}
