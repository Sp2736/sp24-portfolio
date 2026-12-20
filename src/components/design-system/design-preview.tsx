import type { CSSProperties } from "react";
import {
  Badge,
  Button,
  Metric,
  SectionHeading,
  Surface,
} from "@/components/ui";

const BASE_SWATCHES = [
  { name: "Canvas", token: "--color-canvas", hex: "#F2F0EB" },
  { name: "Surface", token: "--color-surface", hex: "#E4E1D9" },
  { name: "Raised", token: "--color-surface-raised", hex: "#F8F6F1" },
  { name: "Structure", token: "--color-structure", hex: "#CBC7BE" },
  { name: "Ink", token: "--color-ink", hex: "#292B29" },
  { name: "Ink Muted", token: "--color-ink-muted", hex: "#5A5E57" },
  { name: "Metal", token: "--color-metal", hex: "#B6B9B6" },
  { name: "Accent", token: "--color-accent", hex: "#7A8471" },
  { name: "Focus", token: "--color-focus", hex: "#465B70" },
] as const;

const CHAPTER_ACCENTS = [
  { name: "Morning", hex: "#B69C7D" },
  { name: "College", hex: "#728797" },
  { name: "Laboratory", hex: "#657A83" },
  { name: "Library", hex: "#927B63" },
  { name: "Travel", hex: "#85917C" },
  { name: "Gym", hex: "#62686B" },
  { name: "Midnight", hex: "#4C5B75" },
  { name: "Writing", hex: "#846C72" },
] as const;

const SCOPED_ACCENT_STYLE = {
  "--scoped-accent": "var(--color-chapter-college)",
  borderLeftWidth: "3px",
  borderLeftColor: "var(--scoped-accent)",
} as CSSProperties;

export function DesignPreview() {
  return (
    <main className="mx-auto max-w-6xl px-[var(--space-page-gutter)] py-10 sm:py-12">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--color-structure)] pb-6">
        <div className="space-y-1">
          <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-annotation)] uppercase tracking-[0.08em] text-[color:var(--color-ink-muted)]">
            Design system / Module 02
          </p>
          <h1 className="text-[length:var(--text-h1)] font-medium leading-[1.15] tracking-[-0.015em] text-[color:var(--color-ink)]">
            SP/24
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="accent">In development</Badge>
          <Badge variant="neutral">Internal preview</Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-8 min-w-0">
          <section aria-labelledby="heading-typography" className="space-y-4">
            <SectionHeading
              headingId="heading-typography"
              eyebrow="01 / Typography"
              title="Editorial hierarchy"
              description="System sans-serif for interface, monospace with tabular numerals for timestamps and metrics, serif for long-form writing."
            />
            <Surface elevation="flat" padding="standard" className="space-y-3">
              <p className="text-[length:var(--text-display)] font-medium leading-[1.05] tracking-[-0.02em]">
                Display 36–64
              </p>
              <p className="text-[length:var(--text-h2)] font-medium leading-[1.2]">
                Heading 2 — Architectural study
              </p>
              <p className="text-[length:var(--text-h3)] font-medium leading-[1.3]">
                Heading 3 — Section subtitle
              </p>
              <p className="max-w-[68ch] text-[length:var(--text-body)] leading-[1.6] text-[color:var(--color-ink)]">
                Body 16px/1.6 — Restrained editorial prose limited to 65–75 characters per line for comfortable reading.
              </p>
              <p className="text-[length:var(--text-small)] text-[color:var(--color-ink-muted)]">
                Small 14px/1.5 — Secondary context and metadata.
              </p>
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-annotation)] tabular-nums text-[color:var(--color-ink-muted)]">
                06:00 — TIMESTAMP MONO TABULAR
              </p>
            </Surface>
          </section>

          <section aria-labelledby="heading-palette" className="space-y-4">
            <SectionHeading
              headingId="heading-palette"
              eyebrow="02 / Palette"
              title="Architectural materials"
              description="Semantic tokens for surfaces, dividers, readable ink, and chapter decorative accents."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {BASE_SWATCHES.map((swatch) => (
                <div
                  key={swatch.token}
                  className="rounded-[var(--radius-control)] border border-[color:var(--color-structure)] bg-[color:var(--color-surface-raised)] p-2.5"
                >
                  <div
                    className="mb-2 h-8 w-full rounded-[var(--radius-detail)] border border-[color:var(--color-structure)]"
                    style={{ backgroundColor: `var(${swatch.token})` }}
                    aria-hidden="true"
                  />
                  <p className="text-[length:var(--text-annotation)] font-medium text-[color:var(--color-ink)]">
                    {swatch.name}
                  </p>
                  <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-annotation)] text-[color:var(--color-ink-muted)]">
                    {swatch.hex}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {CHAPTER_ACCENTS.map((accent) => (
                <span
                  key={accent.name}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-detail)] border border-[color:var(--color-structure)] bg-[color:var(--color-surface-raised)] px-2 py-1 text-[length:var(--text-annotation)]"
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-[1px]"
                    style={{ backgroundColor: accent.hex }}
                    aria-hidden="true"
                  />
                  <span>{accent.name}</span>
                  <span className="font-[family-name:var(--font-mono)] text-[color:var(--color-ink-muted)]">
                    {accent.hex}
                  </span>
                </span>
              ))}
            </div>
          </section>

          <section aria-labelledby="heading-surfaces" className="space-y-4">
            <SectionHeading
              headingId="heading-surfaces"
              eyebrow="03 / Elevation"
              title="Material surfaces"
              description="Flat, raised, and recessed planes with 1px structural borders."
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Surface elevation="flat" padding="compact">
                <p className="text-[length:var(--text-small)] font-medium">Flat</p>
                <p className="text-[length:var(--text-annotation)] text-[color:var(--color-ink-muted)]">
                  Default editorial plane
                </p>
              </Surface>
              <Surface elevation="raised" padding="compact">
                <p className="text-[length:var(--text-small)] font-medium">Raised</p>
                <p className="text-[length:var(--text-annotation)] text-[color:var(--color-ink-muted)]">
                  Tactile card surface
                </p>
              </Surface>
              <Surface elevation="recessed" padding="compact">
                <p className="text-[length:var(--text-small)] font-medium">Recessed</p>
                <p className="text-[length:var(--text-annotation)] text-[color:var(--color-ink-muted)]">
                  Selected or inset state
                </p>
              </Surface>
            </div>
          </section>
        </div>

        <div className="space-y-8 min-w-0">
          <section aria-labelledby="heading-controls" className="space-y-4">
            <SectionHeading
              headingId="heading-controls"
              eyebrow="04 / Controls & Status"
              title="Buttons and badges"
              description="Demonstration controls showing native focus, press, and disabled states."
            />
            <Surface elevation="raised" padding="standard" className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary demo</Button>
                <Button variant="secondary">Secondary demo</Button>
                <Button variant="quiet">Quiet demo</Button>
                <Button variant="secondary" size="compact">
                  Compact demo
                </Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-[color:var(--color-structure)] pt-4">
                <Badge variant="neutral">Neutral</Badge>
                <Badge variant="accent">Accent</Badge>
                <Badge variant="success">Verified</Badge>
                <Badge variant="warning">Pending</Badge>
                <Badge variant="danger">Blocked</Badge>
              </div>
            </Surface>
          </section>

          <section aria-labelledby="heading-metrics" className="space-y-4">
            <SectionHeading
              headingId="heading-metrics"
              eyebrow="05 / Metrics"
              title="Tabular data display"
              description="Sample metric layout; missing values render an explicit unavailable state."
            />
            <Surface elevation="flat" padding="standard" className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Metric
                label="Sample study hours"
                value="04:30"
                note="Illustrative sample only"
              />
              <Metric
                label="External snapshot"
                value={null}
                note="Explicit unavailable state"
              />
            </Surface>
          </section>

          <section aria-labelledby="heading-editorial" className="space-y-4">
            <SectionHeading
              headingId="heading-editorial"
              eyebrow="06 / Editorial Samples"
              title="Project card & journal excerpt"
              description="Illustrative sample layouts using scoped chapter accent."
            />
            <Surface
              as="article"
              elevation="raised"
              padding="standard"
              style={SCOPED_ACCENT_STYLE}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[length:var(--text-h3)] font-medium">
                  Sample Architectural Study
                </h3>
                <Badge variant="neutral">Sample project</Badge>
              </div>
              <p className="max-w-[68ch] text-[length:var(--text-small)] leading-[1.5] text-[color:var(--color-ink-muted)]">
                Illustrative placeholder copy demonstrating how a project summary card pairs a scoped chapter accent border with restrained typography.
              </p>
            </Surface>

            <Surface as="article" elevation="flat" padding="standard" className="space-y-2">
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-annotation)] uppercase tracking-[0.06em] text-[color:var(--color-ink-muted)]">
                Sample journal excerpt
              </p>
              <blockquote className="max-w-[65ch] font-[family-name:var(--font-serif)] text-lg leading-relaxed text-[color:var(--color-ink)]">
                “Morning light across the desk before the room shifts into the day’s work.”
              </blockquote>
            </Surface>
          </section>
        </div>
      </div>
    </main>
  );
}
