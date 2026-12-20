export type SceneObjectCategory =
  | "furniture"
  | "equipment"
  | "decor"
  | "fixture";

export type SceneObjectRepresentation = "procedural" | "model";

export type SceneObject = Readonly<{
  id: string;
  label: string;
  category: SceneObjectCategory;
  assetId?: string;
  representation: SceneObjectRepresentation;
}>;
