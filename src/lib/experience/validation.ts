import {
  CHAPTER_ACCENT_TOKENS,
  CHAPTER_IDS,
  type Asset,
  type ContentEntry,
  type ExperienceRegistry,
  type ExternalLink,
  type Transform,
} from "../../domain";

export type ValidationSeverity = "error" | "warning";

export type ValidationIssue = Readonly<{
  code: string;
  severity: ValidationSeverity;
  path: string;
  message: string;
}>;

const KEBAB_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_RE =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/;

function isValidIsoDate(value: string | undefined): boolean {
  if (!value || !ISO_DATE_RE.test(value)) return false;
  const datePart = value.slice(0, 10);
  const [y, m, d] = datePart.split("-").map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

function isValidPublicPath(path: string | undefined): boolean {
  if (!path) return false;
  if (!path.startsWith("/")) return false;
  if (path.startsWith("//")) return false;
  if (path.includes("..") || path.includes("\\")) return false;
  if (path.includes("@") || path.includes("://")) return false;
  return true;
}

function isValidExternalHref(href: string): boolean {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    return true;
  } catch {
    return false;
  }
}

function isFiniteTransform(t: Transform): boolean {
  const all = [...t.position, ...t.rotation, ...t.scale];
  if (all.length !== 9) return false;
  if (!all.every((n) => Number.isFinite(n))) return false;
  return t.scale.every((s) => s > 0);
}

function validateLinks(
  links: readonly ExternalLink[] | undefined,
  basePath: string,
  issues: ValidationIssue[],
): void {
  if (!links) return;
  links.forEach((link, idx) => {
    if (!link.label.trim()) {
      issues.push({
        code: "LINK_EMPTY_LABEL",
        severity: "error",
        path: `${basePath}.links[${idx}].label`,
        message: "External link label must not be empty.",
      });
    }
    if (!isValidExternalHref(link.href)) {
      issues.push({
        code: "LINK_INVALID_HREF",
        severity: "error",
        path: `${basePath}.links[${idx}].href`,
        message: `External link href "${link.href}" must be a valid https:// URL without credentials.`,
      });
    }
  });
}

function validateAvailableContentPayload(
  entry: ContentEntry,
  basePath: string,
  assetsById: ReadonlyMap<string, Asset>,
  issues: ValidationIssue[],
): void {
  if (entry.availability !== "available") return;

  switch (entry.kind) {
    case "profile":
      if (!entry.introduction?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.introduction`,
          message: "Available profile entry requires an introduction.",
        });
      }
      break;
    case "education":
      if (!entry.institution?.trim() || !entry.degree?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available education entry requires institution and degree.",
        });
      }
      break;
    case "project":
      if (!entry.description?.trim() || !entry.role?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available project entry requires description and role.",
        });
      }
      break;
    case "research":
      if (!entry.abstract?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.abstract`,
          message: "Available research entry requires an abstract.",
        });
      }
      break;
    case "achievement":
      if (!entry.event?.trim() || !entry.achievement?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available achievement entry requires event and achievement.",
        });
      }
      break;
    case "experience":
      if (!entry.organization?.trim() || !entry.role?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available experience entry requires organization and role.",
        });
      }
      break;
    case "repository":
      if (!entry.repositoryLink || !isValidExternalHref(entry.repositoryLink.href)) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.repositoryLink`,
          message: "Available repository entry requires a valid repositoryLink.",
        });
      }
      break;
    case "metric": {
      const hasValue =
        typeof entry.value === "number"
          ? Number.isFinite(entry.value)
          : typeof entry.value === "string" && entry.value.trim().length > 0;
      if (!hasValue) {
        issues.push({
          code: "METRIC_MISSING_VALUE",
          severity: "error",
          path: `${basePath}.value`,
          message: "Available metric entry requires a finite numeric or non-empty string value.",
        });
      }
      if (!entry.source?.trim()) {
        issues.push({
          code: "METRIC_MISSING_SOURCE",
          severity: "error",
          path: `${basePath}.source`,
          message: "Available metric entry requires a source.",
        });
      }
      if (!isValidIsoDate(entry.observedAt)) {
        issues.push({
          code: "METRIC_INVALID_DATE",
          severity: "error",
          path: `${basePath}.observedAt`,
          message: "Available metric entry requires a valid ISO observedAt date.",
        });
      }
      break;
    }
    case "book":
      if (!entry.author?.trim() || !entry.readingStatus) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available book entry requires author and readingStatus.",
        });
      }
      break;
    case "certification":
      if (!entry.issuer?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.issuer`,
          message: "Available certification entry requires issuer.",
        });
      }
      break;
    case "photograph": {
      const asset = entry.assetId ? assetsById.get(entry.assetId) : undefined;
      if (!asset || asset.kind !== "image") {
        issues.push({
          code: "PHOTO_INVALID_ASSET",
          severity: "error",
          path: `${basePath}.assetId`,
          message: "Available photograph entry requires an image assetId.",
        });
      }
      if (!entry.caption?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.caption`,
          message: "Available photograph entry requires a caption.",
        });
      }
      break;
    }
    case "playlist":
      if (!entry.externalLink || !isValidExternalHref(entry.externalLink.href)) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.externalLink`,
          message: "Available playlist entry requires a valid externalLink.",
        });
      }
      break;
    case "composition": {
      const asset = entry.audioAssetId
        ? assetsById.get(entry.audioAssetId)
        : undefined;
      if (!asset || asset.kind !== "audio") {
        issues.push({
          code: "COMPOSITION_INVALID_ASSET",
          severity: "error",
          path: `${basePath}.audioAssetId`,
          message: "Available composition entry requires an audio audioAssetId.",
        });
      }
      break;
    }
    case "writing":
      if (!entry.excerpt?.trim() || !entry.format) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available writing entry requires format and excerpt.",
        });
      }
      break;
    case "fitness":
      if (!entry.category?.trim() || !entry.routineDescription?.trim()) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: basePath,
          message: "Available fitness entry requires category and routineDescription.",
        });
      }
      break;
    case "external-link":
      if (!entry.destination || !isValidExternalHref(entry.destination.href)) {
        issues.push({
          code: "CONTENT_MISSING_PAYLOAD",
          severity: "error",
          path: `${basePath}.destination`,
          message: "Available external-link entry requires a valid destination.",
        });
      }
      break;
  }
}

function collectUniqueIds<T extends { id: string }>(
  items: readonly T[],
  collectionName: string,
  issues: ValidationIssue[],
): Map<string, T> {
  const map = new Map<string, T>();
  items.forEach((item, idx) => {
    const path = `${collectionName}[${idx}].id`;
    if (!KEBAB_ID_RE.test(item.id)) {
      issues.push({
        code: "INVALID_ID_FORMAT",
        severity: "error",
        path,
        message: `ID "${item.id}" must be lowercase kebab-case.`,
      });
    }
    if (map.has(item.id)) {
      issues.push({
        code: "DUPLICATE_ID",
        severity: "error",
        path,
        message: `Duplicate ID "${item.id}" in ${collectionName}.`,
      });
    } else {
      map.set(item.id, item);
    }
  });
  return map;
}

export function validateExperienceRegistry(
  registry: ExperienceRegistry,
): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!KEBAB_ID_RE.test(registry.identity.id)) {
    issues.push({
      code: "INVALID_ID_FORMAT",
      severity: "error",
      path: "identity.id",
      message: `Identity ID "${registry.identity.id}" must be lowercase kebab-case.`,
    });
  }
  if (!registry.identity.displayName.trim()) {
    issues.push({
      code: "IDENTITY_EMPTY_NAME",
      severity: "error",
      path: "identity.displayName",
      message: "Identity displayName must not be empty.",
    });
  }
  validateLinks(registry.identity.links, "identity", issues);

  if (
    !Number.isInteger(registry.bounds.startMinute) ||
    !Number.isInteger(registry.bounds.endMinute) ||
    registry.bounds.endMinute <= registry.bounds.startMinute
  ) {
    issues.push({
      code: "INVALID_TIMELINE_BOUNDS",
      severity: "error",
      path: "bounds",
      message: "Timeline bounds must have finite integer startMinute < endMinute.",
    });
  }

  const chaptersById = collectUniqueIds(registry.chapters, "chapters", issues);
  const roomsById = collectUniqueIds(registry.rooms, "rooms", issues);
  const objectsById = collectUniqueIds(registry.objects, "objects", issues);
  const contentById = collectUniqueIds(registry.content, "content", issues);
  const assetsById = collectUniqueIds(registry.assets, "assets", issues);
  const soundtracksById = collectUniqueIds(
    registry.soundtracks,
    "soundtracks",
    issues,
  );
  collectUniqueIds(registry.interactions, "interactions", issues);

  // Canonical chapter set check
  for (const canonicalId of CHAPTER_IDS) {
    if (!chaptersById.has(canonicalId)) {
      issues.push({
        code: "MISSING_CANONICAL_CHAPTER",
        severity: "error",
        path: "chapters",
        message: `Canonical chapter "${canonicalId}" is missing.`,
      });
    }
  }

  // Chronological ordering & chapter references
  const accentSet = new Set<string>(CHAPTER_ACCENT_TOKENS);
  registry.chapters.forEach((chapter, idx) => {
    const basePath = `chapters[${idx}]`;
    if (!chapter.title.trim()) {
      issues.push({
        code: "CHAPTER_EMPTY_TITLE",
        severity: "error",
        path: `${basePath}.title`,
        message: "Chapter title must not be empty.",
      });
    }
    if (!Number.isInteger(chapter.startMinute)) {
      issues.push({
        code: "CHAPTER_NON_INTEGER_START",
        severity: "error",
        path: `${basePath}.startMinute`,
        message: "Chapter startMinute must be a finite integer.",
      });
    }
    if (idx === 0 && chapter.startMinute !== registry.bounds.startMinute) {
      issues.push({
        code: "CHAPTER_FIRST_MISMATCH",
        severity: "error",
        path: `${basePath}.startMinute`,
        message: "First chapter startMinute must equal bounds.startMinute.",
      });
    }
    if (idx > 0 && chapter.startMinute <= registry.chapters[idx - 1].startMinute) {
      issues.push({
        code: "CHAPTER_UNORDERED",
        severity: "error",
        path: `${basePath}.startMinute`,
        message: `Chapter "${chapter.id}" startMinute must be strictly greater than previous chapter.`,
      });
    }
    if (
      idx === registry.chapters.length - 1 &&
      chapter.startMinute > registry.bounds.endMinute
    ) {
      issues.push({
        code: "CHAPTER_PAST_END",
        severity: "error",
        path: `${basePath}.startMinute`,
        message: "Last chapter startMinute must not exceed bounds.endMinute.",
      });
    }
    if (!roomsById.has(chapter.roomId)) {
      issues.push({
        code: "MISSING_ROOM_REF",
        severity: "error",
        path: `${basePath}.roomId`,
        message: `Room "${chapter.roomId}" does not exist.`,
      });
    }
    if (!accentSet.has(chapter.accentToken)) {
      issues.push({
        code: "INVALID_ACCENT_TOKEN",
        severity: "error",
        path: `${basePath}.accentToken`,
        message: `Accent token "${chapter.accentToken}" is not in CHAPTER_ACCENT_TOKENS.`,
      });
    }
    if (chapter.soundtrackId && !soundtracksById.has(chapter.soundtrackId)) {
      issues.push({
        code: "MISSING_SOUNDTRACK_REF",
        severity: "error",
        path: `${basePath}.soundtrackId`,
        message: `Soundtrack "${chapter.soundtrackId}" does not exist.`,
      });
    }
    const seenContent = new Set<string>();
    chapter.contentIds.forEach((cid, cIdx) => {
      if (seenContent.has(cid)) {
        issues.push({
          code: "DUPLICATE_CHAPTER_CONTENT_REF",
          severity: "error",
          path: `${basePath}.contentIds[${cIdx}]`,
          message: `Duplicate contentId "${cid}" in chapter "${chapter.id}".`,
        });
      }
      seenContent.add(cid);
      if (!contentById.has(cid)) {
        issues.push({
          code: "MISSING_CONTENT_REF",
          severity: "error",
          path: `${basePath}.contentIds[${cIdx}]`,
          message: `Content "${cid}" does not exist.`,
        });
      }
    });
  });

  // Assets validation
  registry.assets.forEach((asset, idx) => {
    const basePath = `assets[${idx}]`;
    if (asset.availability === "available") {
      if (!isValidPublicPath(asset.localPath)) {
        issues.push({
          code: "ASSET_INVALID_PATH",
          severity: "error",
          path: `${basePath}.localPath`,
          message: "Available asset requires a valid public-root localPath.",
        });
      }
      if (!asset.license?.identifier.trim() || !asset.license.author.trim()) {
        issues.push({
          code: "ASSET_MISSING_LICENSE",
          severity: "error",
          path: `${basePath}.license`,
          message: "Available asset requires license identifier and author.",
        });
      }
    } else if (asset.localPath) {
      issues.push({
        code: "PENDING_ASSET_HAS_PATH",
        severity: "error",
        path: `${basePath}.localPath`,
        message: "Pending or unavailable asset must not specify a localPath.",
      });
    }
  });

  // Soundtracks validation
  registry.soundtracks.forEach((track, idx) => {
    const basePath = `soundtracks[${idx}]`;
    if (track.audioAssetId) {
      const asset = assetsById.get(track.audioAssetId);
      if (!asset) {
        issues.push({
          code: "MISSING_ASSET_REF",
          severity: "error",
          path: `${basePath}.audioAssetId`,
          message: `Audio asset "${track.audioAssetId}" does not exist.`,
        });
      } else if (asset.kind !== "audio") {
        issues.push({
          code: "WRONG_ASSET_KIND",
          severity: "error",
          path: `${basePath}.audioAssetId`,
          message: `Soundtrack "${track.id}" references non-audio asset "${asset.id}".`,
        });
      }
    } else if (track.availability === "available") {
      issues.push({
        code: "AVAILABLE_SOUNDTRACK_NO_ASSET",
        severity: "error",
        path: `${basePath}.audioAssetId`,
        message: "Available soundtrack requires audioAssetId.",
      });
    }
  });

  // Objects validation
  registry.objects.forEach((obj, idx) => {
    const basePath = `objects[${idx}]`;
    if (obj.representation === "model") {
      if (!obj.assetId) {
        issues.push({
          code: "MODEL_MISSING_ASSET",
          severity: "error",
          path: `${basePath}.assetId`,
          message: `Model object "${obj.id}" requires an assetId.`,
        });
      } else {
        const asset = assetsById.get(obj.assetId);
        if (!asset) {
          issues.push({
            code: "MISSING_ASSET_REF",
            severity: "error",
            path: `${basePath}.assetId`,
            message: `Asset "${obj.assetId}" does not exist.`,
          });
        } else if (asset.kind !== "model") {
          issues.push({
            code: "WRONG_ASSET_KIND",
            severity: "error",
            path: `${basePath}.assetId`,
            message: `Model object "${obj.id}" references non-model asset "${asset.id}".`,
          });
        }
      }
    }
  });

  // Rooms & placements validation
  registry.rooms.forEach((room, idx) => {
    const basePath = `rooms[${idx}]`;
    const placedIds = new Set<string>();
    room.placements.forEach((placement, pIdx) => {
      const pPath = `${basePath}.placements[${pIdx}]`;
      if (!objectsById.has(placement.objectId)) {
        issues.push({
          code: "MISSING_OBJECT_REF",
          severity: "error",
          path: `${pPath}.objectId`,
          message: `Placed object "${placement.objectId}" does not exist.`,
        });
      }
      if (placedIds.has(placement.objectId)) {
        issues.push({
          code: "DUPLICATE_ROOM_PLACEMENT",
          severity: "error",
          path: `${pPath}.objectId`,
          message: `Object "${placement.objectId}" placed multiple times in room "${room.id}".`,
        });
      }
      placedIds.add(placement.objectId);
      if (!isFiniteTransform(placement.transform)) {
        issues.push({
          code: "INVALID_TRANSFORM",
          severity: "error",
          path: `${pPath}.transform`,
          message: "Placement transform must have finite coordinates and positive scale.",
        });
      }
    });
  });

  // Content validation
  registry.content.forEach((entry, idx) => {
    const basePath = `content[${idx}]`;
    validateLinks(entry.links, basePath, issues);
    if (entry.evidence?.updatedAt && !isValidIsoDate(entry.evidence.updatedAt)) {
      issues.push({
        code: "INVALID_EVIDENCE_DATE",
        severity: "error",
        path: `${basePath}.evidence.updatedAt`,
        message: "Evidence updatedAt must be a valid ISO date.",
      });
    }
    validateAvailableContentPayload(entry, basePath, assetsById, issues);
  });

  // Interactions validation
  const chapterObjectPairs = new Set<string>();
  registry.interactions.forEach((interaction, idx) => {
    const basePath = `interactions[${idx}]`;
    const chapter = chaptersById.get(interaction.chapterId);
    if (!chapter) {
      issues.push({
        code: "MISSING_CHAPTER_REF",
        severity: "error",
        path: `${basePath}.chapterId`,
        message: `Interaction chapter "${interaction.chapterId}" does not exist.`,
      });
      return;
    }
    if (!objectsById.has(interaction.objectId)) {
      issues.push({
        code: "MISSING_OBJECT_REF",
        severity: "error",
        path: `${basePath}.objectId`,
        message: `Interaction object "${interaction.objectId}" does not exist.`,
      });
    } else {
      const room = roomsById.get(chapter.roomId);
      const isPlaced = room?.placements.some(
        (p) => p.objectId === interaction.objectId,
      );
      if (room && !isPlaced) {
        issues.push({
          code: "INTERACTION_OBJECT_NOT_IN_ROOM",
          severity: "error",
          path: `${basePath}.objectId`,
          message: `Object "${interaction.objectId}" is not placed in room "${room.id}" for chapter "${chapter.id}".`,
        });
      }
    }

    const pairKey = `${interaction.chapterId}::${interaction.objectId}`;
    if (chapterObjectPairs.has(pairKey)) {
      issues.push({
        code: "DUPLICATE_CHAPTER_OBJECT_INTERACTION",
        severity: "error",
        path: basePath,
        message: `Duplicate interaction mapping for object "${interaction.objectId}" in chapter "${interaction.chapterId}".`,
      });
    }
    chapterObjectPairs.add(pairKey);

    interaction.contentIds.forEach((cid, cIdx) => {
      if (!contentById.has(cid)) {
        issues.push({
          code: "MISSING_CONTENT_REF",
          severity: "error",
          path: `${basePath}.contentIds[${cIdx}]`,
          message: `Interaction content "${cid}" does not exist.`,
        });
      } else if (!chapter.contentIds.includes(cid)) {
        issues.push({
          code: "INTERACTION_CONTENT_NOT_IN_CHAPTER",
          severity: "error",
          path: `${basePath}.contentIds[${cIdx}]`,
          message: `Content "${cid}" is not listed in chapter "${chapter.id}".`,
        });
      }
    });
  });

  return issues;
}

export function assertValidExperienceRegistry(
  registry: ExperienceRegistry,
): void {
  const issues = validateExperienceRegistry(registry);
  const errors = issues.filter((i) => i.severity === "error");
  if (errors.length > 0) {
    const summary = errors
      .slice(0, 5)
      .map((e) => `[${e.code}] ${e.path}: ${e.message}`)
      .join("; ");
    throw new Error(
      `Invalid ExperienceRegistry (${errors.length} error(s)): ${summary}`,
    );
  }
}
