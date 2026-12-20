import type { Asset } from "./asset";
import type { Soundtrack } from "./audio";
import type { Chapter } from "./chapter";
import type { ContentEntry } from "./content";
import type { Identity } from "./identity";
import type { Interaction } from "./interaction";
import type { SceneObject } from "./object";
import type { Room } from "./room";
import type { TimelineBounds } from "./time";

export type ExperienceRegistry = Readonly<{
  identity: Identity;
  bounds: TimelineBounds;
  chapters: readonly Chapter[];
  rooms: readonly Room[];
  objects: readonly SceneObject[];
  content: readonly ContentEntry[];
  assets: readonly Asset[];
  soundtracks: readonly Soundtrack[];
  interactions: readonly Interaction[];
}>;
