import type { Availability } from "./identity";

export type AssetKind = "model" | "texture" | "image" | "audio";

export type AssetLicense = Readonly<{
  identifier: string;
  author: string;
  attribution?: string;
  source: string;
}>;

export type AssetFallbackStrategy = "procedural" | "omit" | "placeholder";

export type Asset = Readonly<{
  id: string;
  kind: AssetKind;
  availability: Availability;
  localPath?: string;
  sourceUrl?: string;
  license?: AssetLicense;
  fallbackStrategy?: AssetFallbackStrategy;
}>;
