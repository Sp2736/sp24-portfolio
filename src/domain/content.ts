import type { Availability, Evidence, ExternalLink } from "./identity";

export type ContentBase = Readonly<{
  id: string;
  title: string;
  availability: Availability;
  summary?: string;
  evidence?: Evidence;
  links?: readonly ExternalLink[];
}>;

export type ContentEntry =
  | (ContentBase &
      Readonly<{
        kind: "profile";
        introduction?: string;
        interests?: readonly string[];
      }>)
  | (ContentBase &
      Readonly<{
        kind: "education";
        institution?: string;
        degree?: string;
        period?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "project";
        description?: string;
        role?: string;
        technologies?: readonly string[];
        status?: string;
        mediaAssetIds?: readonly string[];
      }>)
  | (ContentBase &
      Readonly<{
        kind: "research";
        abstract?: string;
        methodology?: string;
        publicationStatus?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "achievement";
        event?: string;
        achievement?: string;
        date?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "experience";
        organization?: string;
        role?: string;
        contributions?: readonly string[];
        period?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "repository";
        repositoryLink?: ExternalLink;
        technologies?: readonly string[];
      }>)
  | (ContentBase &
      Readonly<{
        kind: "metric";
        value?: number | string;
        unit?: string;
        source?: string;
        observedAt?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "book";
        author?: string;
        readingStatus?: "reading" | "completed" | "queued";
      }>)
  | (ContentBase &
      Readonly<{
        kind: "certification";
        issuer?: string;
        credentialLink?: ExternalLink;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "photograph";
        assetId?: string;
        caption?: string;
        location?: string;
        date?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "playlist";
        platform?: string;
        externalLink?: ExternalLink;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "composition";
        audioAssetId?: string;
        description?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "writing";
        format?: "poem" | "essay" | "lyrics" | "reflection";
        excerpt?: string;
        fullText?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "fitness";
        category?: string;
        routineDescription?: string;
      }>)
  | (ContentBase &
      Readonly<{
        kind: "external-link";
        destination?: ExternalLink;
      }>);

export type ContentKind = ContentEntry["kind"];
