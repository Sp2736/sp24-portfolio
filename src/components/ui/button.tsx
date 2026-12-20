import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "quiet";
export type ButtonSize = "standard" | "compact";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "sp-btn--primary",
  secondary: "sp-btn--secondary",
  quiet: "sp-btn--quiet",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  standard: "sp-btn--standard",
  compact: "sp-btn--compact",
};

export function Button({
  variant = "secondary",
  size = "standard",
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    "sp-btn",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
