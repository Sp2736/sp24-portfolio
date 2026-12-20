import type { HTMLAttributes } from "react";

export type BadgeVariant =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "sp-badge--neutral",
  accent: "sp-badge--accent",
  success: "sp-badge--success",
  warning: "sp-badge--warning",
  danger: "sp-badge--danger",
};

export function Badge({
  variant = "neutral",
  className,
  children,
  ...rest
}: BadgeProps) {
  const classes = ["sp-badge", VARIANT_CLASSES[variant], className]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
