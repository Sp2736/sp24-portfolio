import type { HTMLAttributes } from "react";

export type HeadingLevel = 2 | 3 | 4;

export type SectionHeadingProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  level?: HeadingLevel;
  headingId?: string;
  eyebrow?: string;
  description?: string;
};

const HEADING_CLASSES: Record<HeadingLevel, string> = {
  2: "text-[length:var(--text-h2)] font-medium leading-[1.2] tracking-[-0.01em] text-[color:var(--color-ink)]",
  3: "text-[length:var(--text-h3)] font-medium leading-[1.3] text-[color:var(--color-ink)]",
  4: "text-base font-medium leading-[1.4] text-[color:var(--color-ink)]",
};

export function SectionHeading({
  title,
  level = 2,
  headingId,
  eyebrow,
  description,
  className,
  ...rest
}: SectionHeadingProps) {
  const HeadingTag = (`h${level}` as const);
  const wrapperClasses = ["space-y-2", className].filter(Boolean).join(" ");

  return (
    <div className={wrapperClasses} {...rest}>
      {eyebrow ? (
        <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-annotation)] uppercase tracking-[0.08em] text-[color:var(--color-ink-muted)]">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag id={headingId} className={HEADING_CLASSES[level]}>
        {title}
      </HeadingTag>
      {description ? (
        <p className="max-w-[68ch] text-[length:var(--text-small)] leading-[1.5] text-[color:var(--color-ink-muted)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
