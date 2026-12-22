export type LabScreenVariant =
  | "dark-editor"
  | "light-docs"
  | "abstract-chart"
  | "paired-panes"
  | "inactive";

export const LAB_SCREEN_VARIANTS: readonly LabScreenVariant[] = Object.freeze([
  "dark-editor",
  "light-docs",
  "abstract-chart",
  "paired-panes",
  "inactive",
]);

const ACTIVE_VARIANTS: readonly LabScreenVariant[] = Object.freeze([
  "dark-editor",
  "light-docs",
  "abstract-chart",
  "paired-panes",
]);

const SLOT_SCREEN_MAP: Readonly<Record<string, LabScreenVariant>> =
  Object.freeze({
    F1: "dark-editor",
    F2: "paired-panes",
    F3: "inactive",
    F4: "light-docs",
    F5: "dark-editor",
    N1: "abstract-chart",
    N2: "inactive",
    N3: "dark-editor",
    N4: "light-docs",
    N5: "abstract-chart",
    I1a: "dark-editor",
    I2a: "light-docs",
    I3a: "inactive",
    I4a: "paired-panes",
    I1b: "paired-panes",
    I2b: "dark-editor",
    I3b: "abstract-chart",
    I4b: "inactive",
  });

/**
 * Returns deterministic, original, anonymous screen artwork variant for a slot.
 * Zero external URLs, zero copied UI screenshots, zero personal data or code.
 */
export function getLabScreenVariant(slotId: string): LabScreenVariant {
  return SLOT_SCREEN_MAP[slotId] ?? "inactive";
}

export function isActiveLabScreenVariant(variant: LabScreenVariant): boolean {
  return (ACTIVE_VARIANTS as readonly string[]).includes(variant);
}
