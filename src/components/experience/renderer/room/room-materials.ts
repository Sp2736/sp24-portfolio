import type { ArchitecturalMaterialRole } from "@/lib/experience/renderer";

export type MaterialParams = Readonly<{
  color: string;
  roughness: number;
  metalness: number;
}>;

export const ROOM_MATERIAL_PARAMS: Record<
  Exclude<ArchitecturalMaterialRole, "window-glazing">,
  MaterialParams
> = {
  "foundation-limestone": {
    color: "#E4E1D9",
    roughness: 0.92,
    metalness: 0.02,
  },
  "floor-subbase": {
    color: "#C4BEB3",
    roughness: 0.94,
    metalness: 0.02,
  },
  "floor-timber": {
    color: "#D8CFC0",
    roughness: 0.84,
    metalness: 0.03,
  },
  "wall-plaster": {
    color: "#F8F6F1",
    roughness: 0.9,
    metalness: 0.02,
  },
  "skirting-trim": {
    color: "#CBC7BE",
    roughness: 0.88,
    metalness: 0.02,
  },
  "window-frame": {
    color: "#4B4E49",
    roughness: 0.65,
    metalness: 0.25,
  },
  "window-sill": {
    color: "#CFC8BC",
    roughness: 0.82,
    metalness: 0.03,
  },
};
