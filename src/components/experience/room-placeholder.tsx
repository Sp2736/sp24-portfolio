import styles from "./experience-shell.module.css";

export function RoomPlaceholder() {
  return (
    <div className={styles.placeholder}>
      <svg
        viewBox="0 0 400 280"
        className={styles.placeholderSvg}
        aria-hidden="true"
        focusable="false"
      >
        {/* Floor plinth */}
        <polygon
          points="200,242 64,174 200,106 336,174"
          fill="var(--color-surface)"
          stroke="var(--color-control-border)"
          strokeWidth="1.25"
        />
        <polygon
          points="64,174 200,242 200,254 64,186"
          fill="var(--color-structure)"
          stroke="var(--color-control-border)"
          strokeWidth="1.25"
        />
        <polygon
          points="200,242 336,174 336,186 200,254"
          fill="var(--color-metal)"
          stroke="var(--color-control-border)"
          strokeWidth="1.25"
        />

        {/* Back-left cutaway wall */}
        <polygon
          points="64,174 64,72 200,4 200,106"
          fill="var(--color-surface-raised)"
          stroke="var(--color-control-border)"
          strokeWidth="1.25"
        />

        {/* Back-right cutaway wall */}
        <polygon
          points="200,106 200,4 336,72 336,174"
          fill="var(--color-canvas)"
          stroke="var(--color-control-border)"
          strokeWidth="1.25"
        />

        {/* Subtle architectural construction grid */}
        <line
          x1="132"
          y1="140"
          x2="268"
          y2="208"
          stroke="var(--color-structure)"
          strokeWidth="0.75"
          strokeDasharray="3 3"
        />
        <line
          x1="268"
          y1="140"
          x2="132"
          y2="208"
          stroke="var(--color-structure)"
          strokeWidth="0.75"
          strokeDasharray="3 3"
        />

        {/* Scoped chapter accent datum line */}
        <line
          x1="200"
          y1="4"
          x2="200"
          y2="106"
          stroke="var(--stage-accent, var(--color-accent))"
          strokeWidth="2"
        />
      </svg>

      <p className={styles.placeholderCaption}>
        Room preview — 3D environment in development
      </p>
    </div>
  );
}
