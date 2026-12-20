import type { ChapterId } from "./chapter";

export type Interaction = Readonly<{
  id: string;
  chapterId: ChapterId;
  objectId: string;
  contentIds: readonly string[];
  label: string;
}>;
