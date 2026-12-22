import type { Room, Transform } from "../domain";

function t(
  x: number,
  y: number,
  z: number,
  ry = 0,
): Transform {
  return {
    position: [x, y, z],
    rotation: [0, ry, 0],
    scale: [1, 1, 1],
  };
}

export const ROOMS: readonly Room[] = [
  {
    id: "bedroom",
    title: "Bedroom",
    environment: { lighting: "morning", materialPreset: "warm-ivory" },
    placements: [
      { objectId: "bed", transform: t(-0.73, 0, -0.59), enter: "fold", exit: "fold" },
      { objectId: "bedroom-wardrobe", transform: t(0.82, 0, -1.36), enter: "assemble", exit: "disassemble" },
      { objectId: "nightstand", transform: t(1.47, 0, 0.42, -Math.PI / 2), enter: "rise", exit: "sink" },
      { objectId: "bedroom-bench", transform: t(1.47, 0, -0.26, -Math.PI / 2), enter: "rise", exit: "sink" },
      { objectId: "bedroom-left-storage", transform: t(-1.49, 0, 1.16, Math.PI / 2), enter: "rise", exit: "sink" },
    ],
  },
  {
    id: "transit",
    title: "Transit corner",
    environment: { lighting: "morning", materialPreset: "slate-stone" },
    placements: [
      { objectId: "transit-bench", transform: t(-0.4, 0, -0.5), enter: "slide", exit: "slide" },
      { objectId: "headphones", transform: t(-0.2, 0.5, -0.5), enter: "fade", exit: "fade" },
    ],
  },
  {
    id: "classroom",
    title: "Classroom",
    environment: { lighting: "day", materialPreset: "limestone" },
    placements: [
      { objectId: "classroom-desk", transform: t(0.3, 0, 0.35), enter: "rise", exit: "sink" },
      { objectId: "whiteboard", transform: t(-1.3, 0, -1.28), enter: "slide", exit: "slide" },
    ],
  },
  {
    id: "laboratory",
    title: "Computer laboratory",
    environment: { lighting: "day", materialPreset: "steel-neutral" },
    placements: [
      { objectId: "lab-workstation", transform: t(0.35, 0, -0.05), enter: "assemble", exit: "disassemble" },
      { objectId: "whiteboard", transform: t(-1.1, 0, -1.28), enter: "slide", exit: "slide" },
    ],
  },
  {
    id: "reading-room",
    title: "Reading room",
    environment: { lighting: "day", materialPreset: "walnut-ivory" },
    placements: [
      { objectId: "bookshelf", transform: t(-1.0, 0, -1.0), enter: "assemble", exit: "disassemble" },
      { objectId: "reading-desk", transform: t(0.3, 0, 0.1), enter: "rise", exit: "sink" },
    ],
  },
  {
    id: "photography-studio",
    title: "Photography studio",
    environment: { lighting: "evening", materialPreset: "sage-plaster" },
    placements: [
      { objectId: "camera", transform: t(-0.3, 0.8, 0.2), enter: "rise", exit: "sink" },
      { objectId: "photo-display", transform: t(0.4, 1.0, -1.2), enter: "slide", exit: "slide" },
    ],
  },
  {
    id: "training-room",
    title: "Training room",
    environment: { lighting: "evening", materialPreset: "graphite-matte" },
    placements: [
      { objectId: "training-bench", transform: t(-0.4, 0, 0.15), enter: "fold", exit: "fold" },
      { objectId: "weights", transform: t(0.85, 0, -0.38), enter: "rise", exit: "sink" },
    ],
  },
  {
    id: "office",
    title: "Office workspace",
    environment: { lighting: "night", materialPreset: "warm-concrete" },
    placements: [
      { objectId: "office-desk", transform: t(0, 0, -0.2), enter: "rise", exit: "sink" },
    ],
  },
  {
    id: "developer-studio",
    title: "Developer studio",
    environment: { lighting: "night", materialPreset: "midnight-slate" },
    placements: [
      { objectId: "developer-monitors", transform: t(0, 0.75, -0.4), enter: "assemble", exit: "disassemble" },
    ],
  },
  {
    id: "creative-studio",
    title: "Writing & music studio",
    environment: { lighting: "night", materialPreset: "burgundy-oak" },
    placements: [
      { objectId: "notebook", transform: t(-0.3, 0.75, 0.1), enter: "fade", exit: "fade" },
      { objectId: "instrument", transform: t(0.7, 0, -0.3), enter: "rise", exit: "sink" },
    ],
  },
  {
    id: "bedroom-night",
    title: "Bedroom at night",
    environment: { lighting: "night", materialPreset: "quiet-night" },
    placements: [
      { objectId: "bed", transform: t(-0.73, 0, -0.59), enter: "fold", exit: "fold" },
      { objectId: "bedroom-wardrobe", transform: t(0.82, 0, -1.36), enter: "assemble", exit: "disassemble" },
      { objectId: "nightstand", transform: t(1.47, 0, 0.42, -Math.PI / 2), enter: "rise", exit: "sink" },
      { objectId: "bedroom-bench", transform: t(1.47, 0, -0.26, -Math.PI / 2), enter: "rise", exit: "sink" },
      { objectId: "bedroom-left-storage", transform: t(-1.49, 0, 1.16, Math.PI / 2), enter: "rise", exit: "sink" },
    ],
  },
];
