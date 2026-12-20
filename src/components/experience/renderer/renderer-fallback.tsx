import { Button } from "@/components/ui";
import type { RendererStatus } from "@/lib/experience/renderer";
import { RoomPlaceholder } from "../room-placeholder";
import styles from "./renderer.module.css";

export type RendererFallbackProps = {
  status: Exclude<RendererStatus, "ready">;
  onRetry?: () => void;
};

const STATUS_MESSAGES: Record<Exclude<RendererStatus, "ready">, string> = {
  checking: "Architectural rendering preview — checking 3D support",
  loading: "Architectural rendering preview — loading 3D canvas",
  unsupported: "2D architectural schematic — WebGL unavailable in this browser",
  failed: "2D architectural schematic — 3D preview paused after an error",
  "context-lost": "2D architectural schematic — WebGL context was lost",
  static: "2D architectural schematic — static view active",
};

export function RendererFallback({ status, onRetry }: RendererFallbackProps) {
  const showRetry =
    (status === "failed" || status === "context-lost") && Boolean(onRetry);

  return (
    <div className={styles.fallbackOverlay}>
      <RoomPlaceholder />
      <p className={styles.statusLabel}>{STATUS_MESSAGES[status]}</p>
      {showRetry ? (
        <Button variant="secondary" size="compact" onClick={onRetry}>
          Retry 3D preview
        </Button>
      ) : null}
    </div>
  );
}
