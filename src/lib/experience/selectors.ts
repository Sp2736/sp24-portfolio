import type {
  Asset,
  Chapter,
  ContentEntry,
  ExperienceRegistry,
  Interaction,
  ObjectPlacement,
  Room,
  SceneObject,
  Soundtrack,
} from "../../domain";

export type RegistryIndex = Readonly<{
  chaptersById: ReadonlyMap<string, Chapter>;
  roomsById: ReadonlyMap<string, Room>;
  objectsById: ReadonlyMap<string, SceneObject>;
  contentById: ReadonlyMap<string, ContentEntry>;
  assetsById: ReadonlyMap<string, Asset>;
  soundtracksById: ReadonlyMap<string, Soundtrack>;
  interactionsById: ReadonlyMap<string, Interaction>;
}>;

export function createRegistryIndex(registry: ExperienceRegistry): RegistryIndex {
  return {
    chaptersById: new Map(registry.chapters.map((c) => [c.id, c])),
    roomsById: new Map(registry.rooms.map((r) => [r.id, r])),
    objectsById: new Map(registry.objects.map((o) => [o.id, o])),
    contentById: new Map(registry.content.map((c) => [c.id, c])),
    assetsById: new Map(registry.assets.map((a) => [a.id, a])),
    soundtracksById: new Map(registry.soundtracks.map((s) => [s.id, s])),
    interactionsById: new Map(registry.interactions.map((i) => [i.id, i])),
  };
}

export function getChapterById(
  registry: ExperienceRegistry,
  chapterId: string,
): Chapter | undefined {
  return registry.chapters.find((c) => c.id === chapterId);
}

export function getRoomById(
  registry: ExperienceRegistry,
  roomId: string,
): Room | undefined {
  return registry.rooms.find((r) => r.id === roomId);
}

export function getObjectById(
  registry: ExperienceRegistry,
  objectId: string,
): SceneObject | undefined {
  return registry.objects.find((o) => o.id === objectId);
}

export function getContentById(
  registry: ExperienceRegistry,
  contentId: string,
): ContentEntry | undefined {
  return registry.content.find((c) => c.id === contentId);
}

export function getAssetById(
  registry: ExperienceRegistry,
  assetId: string,
): Asset | undefined {
  return registry.assets.find((a) => a.id === assetId);
}

export function getSoundtrackById(
  registry: ExperienceRegistry,
  soundtrackId: string,
): Soundtrack | undefined {
  return registry.soundtracks.find((s) => s.id === soundtrackId);
}

export function getInteractionById(
  registry: ExperienceRegistry,
  interactionId: string,
): Interaction | undefined {
  return registry.interactions.find((i) => i.id === interactionId);
}

export function getContentForChapter(
  registry: ExperienceRegistry,
  chapterId: string,
): readonly ContentEntry[] {
  const chapter = getChapterById(registry, chapterId);
  if (!chapter) return [];

  const result: ContentEntry[] = [];
  for (const contentId of chapter.contentIds) {
    const entry = getContentById(registry, contentId);
    if (entry) result.push(entry);
  }
  return result;
}

export function getPlacementsForChapter(
  registry: ExperienceRegistry,
  chapterId: string,
): readonly ObjectPlacement[] {
  const chapter = getChapterById(registry, chapterId);
  if (!chapter) return [];
  const room = getRoomById(registry, chapter.roomId);
  if (!room) return [];
  return room.placements;
}

export function getSoundtrackForChapter(
  registry: ExperienceRegistry,
  chapterId: string,
): Soundtrack | undefined {
  const chapter = getChapterById(registry, chapterId);
  if (!chapter?.soundtrackId) return undefined;
  return getSoundtrackById(registry, chapter.soundtrackId);
}

export function getInteractionsForObjectInChapter(
  registry: ExperienceRegistry,
  chapterId: string,
  objectId: string,
): readonly Interaction[] {
  return registry.interactions.filter(
    (i) => i.chapterId === chapterId && i.objectId === objectId,
  );
}

export function getObjectsForContentInChapter(
  registry: ExperienceRegistry,
  chapterId: string,
  contentId: string,
): readonly SceneObject[] {
  const objectIds = new Set<string>();
  for (const interaction of registry.interactions) {
    if (
      interaction.chapterId === chapterId &&
      interaction.contentIds.includes(contentId)
    ) {
      objectIds.add(interaction.objectId);
    }
  }
  const result: SceneObject[] = [];
  for (const objectId of objectIds) {
    const obj = getObjectById(registry, objectId);
    if (obj) result.push(obj);
  }
  return result;
}
