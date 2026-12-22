"use client";

import type { PilotFallbackKey } from "@/lib/experience/renderer/assets";

export type AssetFallbackProps = {
  fallbackKey: PilotFallbackKey;
};

const MAT_WOOD = { color: "#C6B298", roughness: 0.85, metalness: 0.03 };
const MAT_WOOD_DARK = { color: "#9C8469", roughness: 0.88, metalness: 0.03 };
const MAT_LINEN = { color: "#F2EFE8", roughness: 0.94, metalness: 0.01 };
const MAT_BLANKET = { color: "#7E8B78", roughness: 0.92, metalness: 0.02 };
const MAT_STEEL = { color: "#4E5352", roughness: 0.62, metalness: 0.35 };
const MAT_BOARD = { color: "#F8F6F1", roughness: 0.72, metalness: 0.02 };
const MAT_PAD = { color: "#46494B", roughness: 0.86, metalness: 0.04 };
const MAT_SCREEN = { color: "#3B4248", roughness: 0.48, metalness: 0.18 };

function BedModel() {
  return (
    <group name="procedural-bed">
      {/* Legs (Y: 0 -> 0.12) */}
      <mesh position={[-0.42, 0.06, -0.92]}><boxGeometry args={[0.06, 0.12, 0.06]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[0.42, 0.06, -0.92]}><boxGeometry args={[0.06, 0.12, 0.06]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[-0.42, 0.06, 0.92]}><boxGeometry args={[0.06, 0.12, 0.06]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[0.42, 0.06, 0.92]}><boxGeometry args={[0.06, 0.12, 0.06]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      {/* Timber frame (Y: 0.12 -> 0.28) */}
      <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.95, 0.16, 2.0]} /><meshStandardMaterial {...MAT_WOOD} /></mesh>
      {/* Headboard (Y: 0.28 -> 0.65) */}
      <mesh position={[0, 0.465, -0.96]}><boxGeometry args={[0.95, 0.37, 0.08]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      {/* Mattress (Y: 0.28 -> 0.46) */}
      <mesh position={[0, 0.37, 0.02]}><boxGeometry args={[0.88, 0.18, 1.88]} /><meshStandardMaterial {...MAT_LINEN} /></mesh>
      {/* Blanket */}
      <mesh position={[0, 0.47, 0.36]}><boxGeometry args={[0.9, 0.04, 1.18]} /><meshStandardMaterial {...MAT_BLANKET} /></mesh>
      {/* Pillow */}
      <mesh position={[0, 0.51, -0.68]}><boxGeometry args={[0.56, 0.09, 0.34]} /><meshStandardMaterial {...MAT_LINEN} /></mesh>
    </group>
  );
}

function NightstandModel() {
  return (
    <group name="procedural-nightstand">
      <mesh position={[-0.19, 0.05, -0.17]}><boxGeometry args={[0.04, 0.1, 0.04]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[0.19, 0.05, -0.17]}><boxGeometry args={[0.04, 0.1, 0.04]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[-0.19, 0.05, 0.17]}><boxGeometry args={[0.04, 0.1, 0.04]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[0.19, 0.05, 0.17]}><boxGeometry args={[0.04, 0.1, 0.04]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[0, 0.31, 0]}><boxGeometry args={[0.46, 0.42, 0.42]} /><meshStandardMaterial {...MAT_WOOD} /></mesh>
      <mesh position={[0, 0.38, 0.215]}><boxGeometry args={[0.38, 0.16, 0.01]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
      <mesh position={[0, 0.2, 0.215]}><boxGeometry args={[0.38, 0.16, 0.01]} /><meshStandardMaterial {...MAT_WOOD_DARK} /></mesh>
    </group>
  );
}

function ClassroomDeskModel() {
  return (
    <group name="procedural-classroom-desk">
      {/* Steel legs (Y: 0 -> 0.71) */}
      <mesh position={[-0.52, 0.355, -0.24]}><boxGeometry args={[0.04, 0.71, 0.04]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0.52, 0.355, -0.24]}><boxGeometry args={[0.04, 0.71, 0.04]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[-0.52, 0.355, 0.24]}><boxGeometry args={[0.04, 0.71, 0.04]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0.52, 0.355, 0.24]}><boxGeometry args={[0.04, 0.71, 0.04]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      {/* Crossbar */}
      <mesh position={[0, 0.24, -0.24]}><boxGeometry args={[1.04, 0.03, 0.03]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      {/* Desk top (Y: 0.71 -> 0.75) */}
      <mesh position={[0, 0.73, 0]}><boxGeometry args={[1.15, 0.04, 0.6]} /><meshStandardMaterial {...MAT_WOOD} /></mesh>
    </group>
  );
}

function WhiteboardModel() {
  return (
    <group name="procedural-whiteboard">
      {/* Backing frame anchored at rear face Z=0, facing +Z */}
      <mesh position={[0, 0, 0.018]}><boxGeometry args={[1.5, 0.95, 0.036]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      {/* Plain writing face */}
      <mesh position={[0, 0.01, 0.038]}><boxGeometry args={[1.42, 0.87, 0.006]} /><meshStandardMaterial {...MAT_BOARD} /></mesh>
      {/* Marker tray */}
      <mesh position={[0, -0.46, 0.042]}><boxGeometry args={[0.9, 0.025, 0.03]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
    </group>
  );
}

function LabWorkstationModel() {
  return (
    <group name="procedural-lab-workstation">
      {/* Desk frame */}
      <mesh position={[-0.6, 0.355, -0.28]}><boxGeometry args={[0.05, 0.71, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0.6, 0.355, -0.28]}><boxGeometry args={[0.05, 0.71, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[-0.6, 0.355, 0.28]}><boxGeometry args={[0.05, 0.71, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0.6, 0.355, 0.28]}><boxGeometry args={[0.05, 0.71, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      {/* Top */}
      <mesh position={[0, 0.73, 0]}><boxGeometry args={[1.3, 0.04, 0.68]} /><meshStandardMaterial {...MAT_WOOD} /></mesh>
      {/* Monitor stand + panel (top Y: 1.18) */}
      <mesh position={[0, 0.84, -0.18]}><boxGeometry args={[0.06, 0.18, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0, 0.76, -0.18]}><boxGeometry args={[0.24, 0.02, 0.18]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0, 1.0, -0.15]}><boxGeometry args={[0.58, 0.36, 0.03]} /><meshStandardMaterial {...MAT_SCREEN} /></mesh>
      {/* Minimal keyboard silhouette */}
      <mesh position={[0, 0.76, 0.14]}><boxGeometry args={[0.38, 0.02, 0.14]} /><meshStandardMaterial {...MAT_PAD} /></mesh>
    </group>
  );
}

function TrainingBenchModel() {
  return (
    <group name="procedural-training-bench">
      {/* Grounded feet & steel support */}
      <mesh position={[-0.44, 0.02, 0]}><boxGeometry args={[0.08, 0.04, 0.36]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0.44, 0.02, 0]}><boxGeometry args={[0.08, 0.04, 0.36]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[-0.44, 0.21, 0]}><boxGeometry args={[0.05, 0.34, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0.44, 0.21, 0]}><boxGeometry args={[0.05, 0.34, 0.05]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      <mesh position={[0, 0.37, 0]}><boxGeometry args={[0.96, 0.04, 0.06]} /><meshStandardMaterial {...MAT_STEEL} /></mesh>
      {/* Padded top (Y: 0.39 -> 0.46) */}
      <mesh position={[0, 0.425, 0]}><boxGeometry args={[1.15, 0.07, 0.32]} /><meshStandardMaterial {...MAT_PAD} /></mesh>
    </group>
  );
}

function DumbbellUnit({ x }: { x: number }) {
  return (
    <group position={[x, 0.08, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.22, 10]} />
        <meshStandardMaterial {...MAT_STEEL} />
      </mesh>
      <mesh position={[-0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.06, 12]} />
        <meshStandardMaterial {...MAT_PAD} />
      </mesh>
      <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.06, 12]} />
        <meshStandardMaterial {...MAT_PAD} />
      </mesh>
    </group>
  );
}

function WeightsModel() {
  return (
    <group name="procedural-weights">
      <DumbbellUnit x={-0.18} />
      <DumbbellUnit x={0.18} />
    </group>
  );
}

export function AssetFallback({ fallbackKey }: AssetFallbackProps) {
  switch (fallbackKey) {
    case "bed":
      return <BedModel />;
    case "nightstand":
      return <NightstandModel />;
    case "classroom-desk":
      return <ClassroomDeskModel />;
    case "whiteboard":
      return <WhiteboardModel />;
    case "lab-workstation":
      return <LabWorkstationModel />;
    case "training-bench":
      return <TrainingBenchModel />;
    case "weights":
      return <WeightsModel />;
  }
}
