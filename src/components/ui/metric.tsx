import type { HTMLAttributes } from "react";

export type MetricProps = HTMLAttributes<HTMLDListElement> & {
  label: string;
  value?: string | null;
  note?: string;
  unavailableLabel?: string;
};

export function Metric({
  label,
  value,
  note,
  unavailableLabel = "Unavailable",
  className,
  ...rest
}: MetricProps) {
  const hasValue = typeof value === "string" && value.trim().length > 0;
  const classes = ["space-y-1", className].filter(Boolean).join(" ");

  return (
    <dl className={classes} {...rest}>
      <dt className="text-[length:var(--text-annotation)] uppercase tracking-[0.06em] text-[color:var(--color-ink-muted)]">
        {label}
      </dt>
      <dd className="font-[family-name:var(--font-mono)] text-2xl font-medium tabular-nums text-[color:var(--color-ink)]">
        {hasValue ? value : unavailableLabel}
      </dd>
      {note ? (
        <dd className="text-[length:var(--text-annotation)] leading-[1.4] text-[color:var(--color-ink-muted)]">
          {note}
        </dd>
      ) : null}
    </dl>
  );
}
