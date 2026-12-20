import type { HTMLAttributes } from "react";

export type SurfaceElevation = "flat" | "raised" | "recessed";
export type SurfacePadding = "none" | "compact" | "standard" | "spacious";

export type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article";
  elevation?: SurfaceElevation;
  padding?: SurfacePadding;
};

const ELEVATION_CLASSES: Record<SurfaceElevation, string> = {
  flat: "sp-surface--flat",
  raised: "sp-surface--raised",
  recessed: "sp-surface--recessed",
};

const PADDING_CLASSES: Record<SurfacePadding, string> = {
  none: "p-0",
  compact: "p-3",
  standard: "p-5",
  spacious: "p-8",
};

export function Surface({
  as = "div",
  elevation = "flat",
  padding = "standard",
  className,
  children,
  ...rest
}: SurfaceProps) {
  const Component = as;
  const classes = [
    "sp-surface",
    ELEVATION_CLASSES[elevation],
    PADDING_CLASSES[padding],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
