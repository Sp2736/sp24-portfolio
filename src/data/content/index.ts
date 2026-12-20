import type { ContentEntry } from "../../domain";
import { ACHIEVEMENTS_CONTENT } from "./achievements";
import { CREATIVE_CONTENT } from "./creative";
import { EDUCATION_CONTENT } from "./education";
import { ENGINEERING_CONTENT } from "./engineering";
import { FITNESS_CONTENT } from "./fitness";
import { MUSIC_CONTENT } from "./music";
import { PERSONAL_CONTENT } from "./personal";
import { PHOTOGRAPHY_CONTENT } from "./photography";
import { PROFESSIONAL_CONTENT } from "./professional";
import { PROJECTS_CONTENT } from "./projects";
import { READING_CONTENT } from "./reading";
import { RESEARCH_CONTENT } from "./research";

export const CONTENT_ENTRIES: readonly ContentEntry[] = [
  ...PERSONAL_CONTENT,
  ...MUSIC_CONTENT,
  ...EDUCATION_CONTENT,
  ...PROJECTS_CONTENT,
  ...RESEARCH_CONTENT,
  ...ACHIEVEMENTS_CONTENT,
  ...READING_CONTENT,
  ...PHOTOGRAPHY_CONTENT,
  ...FITNESS_CONTENT,
  ...PROFESSIONAL_CONTENT,
  ...ENGINEERING_CONTENT,
  ...CREATIVE_CONTENT,
];
