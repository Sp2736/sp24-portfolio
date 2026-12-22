"use client";

import {
  PILOT_PROCEDURAL_SPECS,
  type ProceduralMaterialRole,
  type ProceduralPart,
} from "@/lib/experience/renderer/assets/procedural-layout";
import type { PilotFallbackKey } from "@/lib/experience/renderer/assets";
import {
  BedroomBedModel,
  BedroomBenchModel,
  BedroomChestModel,
  BedroomLeftStorageModel,
  BedroomWardrobeModel,
} from "./bedroom";

export type AssetFallbackProps = {
  fallbackKey: PilotFallbackKey;
};

const MATERIAL_BY_ROLE: Readonly<
  Record<
    ProceduralMaterialRole,
    { color: string; roughness: number; metalness: number }
  >
> = {
  wood: { color: "#C6B298", roughness: 0.85, metalness: 0.03 },
  "wood-dark": { color: "#9C8469", roughness: 0.88, metalness: 0.03 },
  linen: { color: "#F2EFE8", roughness: 0.94, metalness: 0.01 },
  blanket: { color: "#7E8B78", roughness: 0.92, metalness: 0.02 },
  steel: { color: "#4E5352", roughness: 0.62, metalness: 0.35 },
  board: { color: "#F8F6F1", roughness: 0.72, metalness: 0.02 },
  pad: { color: "#46494B", roughness: 0.86, metalness: 0.04 },
  screen: { color: "#3B4248", roughness: 0.48, metalness: 0.18 },
};

function ProceduralPartMesh({ part }: { part: ProceduralPart }) {
  const material = MATERIAL_BY_ROLE[part.materialRole];
  if (part.kind === "box") {
    return (
      <mesh
        name={part.id}
        position={[...part.position]}
        rotation={[...part.rotation]}
      >
        <boxGeometry args={[...part.size]} />
        <meshStandardMaterial {...material} />
      </mesh>
    );
  }
  return (
    <mesh
      name={part.id}
      position={[...part.position]}
      rotation={[...part.rotation]}
    >
      <cylinderGeometry
        args={[part.radius, part.radius, part.height, part.radialSegments]}
      />
      <meshStandardMaterial {...material} />
    </mesh>
  );
}

/**
 * Renders original Reference Room B01 hero/side assets for the bedroom
 * chapters and PILOT_PROCEDURAL_SPECS for college/lab/gym pilot chapters.
 */
export function AssetFallback({ fallbackKey }: AssetFallbackProps) {
  switch (fallbackKey) {
    case "bed":
      return <BedroomBedModel />;
    case "nightstand":
      return <BedroomChestModel />;
    case "bedroom-wardrobe":
      return <BedroomWardrobeModel />;
    case "bedroom-bench":
      return <BedroomBenchModel />;
    case "bedroom-left-storage":
      return <BedroomLeftStorageModel />;
    default: {
      const spec = PILOT_PROCEDURAL_SPECS[fallbackKey];
      return (
        <group name={`procedural-${fallbackKey}`}>
          {spec.parts.map((part) => (
            <ProceduralPartMesh key={part.id} part={part} />
          ))}
        </group>
      );
    }
  }
}
