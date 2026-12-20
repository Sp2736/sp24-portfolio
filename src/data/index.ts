import type { ExperienceRegistry } from "../domain";
import { ASSETS } from "./assets";
import { SOUNDTRACKS } from "./audio";
import { CHAPTERS } from "./chapters";
import { CONTENT_ENTRIES } from "./content";
import { IDENTITY } from "./identity";
import { INTERACTIONS } from "./interactions";
import { SCENE_OBJECTS } from "./objects";
import { ROOMS } from "./rooms";

export const experienceRegistry: ExperienceRegistry = {
  identity: IDENTITY,
  bounds: {
    startMinute: 360,
    endMinute: 1620,
  },
  chapters: CHAPTERS,
  rooms: ROOMS,
  objects: SCENE_OBJECTS,
  content: CONTENT_ENTRIES,
  assets: ASSETS,
  soundtracks: SOUNDTRACKS,
  interactions: INTERACTIONS,
};

export {
  ASSETS,
  CHAPTERS,
  CONTENT_ENTRIES,
  IDENTITY,
  INTERACTIONS,
  ROOMS,
  SCENE_OBJECTS,
  SOUNDTRACKS,
};
