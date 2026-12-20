export type Vec3 = readonly [number, number, number];

export type Transform = Readonly<{
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
}>;

export type EnterTransition = "rise" | "slide" | "fold" | "assemble" | "fade";
export type ExitTransition =
  | "sink"
  | "slide"
  | "fold"
  | "disassemble"
  | "fade";

export type ObjectPlacement = Readonly<{
  objectId: string;
  transform: Transform;
  enter: EnterTransition;
  exit: ExitTransition;
}>;

export type LightingPreset = "morning" | "day" | "evening" | "night";

export type RoomEnvironment = Readonly<{
  lighting: LightingPreset;
  materialPreset: string;
}>;

export type Room = Readonly<{
  id: string;
  title: string;
  environment: RoomEnvironment;
  placements: readonly ObjectPlacement[];
}>;
