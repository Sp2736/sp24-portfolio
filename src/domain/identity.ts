export type Availability = "available" | "pending" | "unavailable";

export type EvidenceSource = "owner" | "repository" | "manual-snapshot";

export type Evidence = Readonly<{
  source: EvidenceSource;
  reference?: string;
  updatedAt?: string;
}>;

export type ExternalLinkKind =
  | "portfolio"
  | "repository"
  | "profile"
  | "demo"
  | "credential"
  | "other";

export type ExternalLink = Readonly<{
  label: string;
  href: string;
  kind: ExternalLinkKind;
}>;

export type Identity = Readonly<{
  id: string;
  displayName: string;
  links: readonly ExternalLink[];
  introduction?: string;
}>;
