"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { TimeController } from "@/lib/experience/controller";
import {
  createInitialRendererHostState,
  reduceRendererHostState,
  resolveRenderQuality,
} from "@/lib/experience/renderer";
import { RendererErrorBoundary } from "./renderer-error-boundary";
import { RendererFallback } from "./renderer-fallback";
import styles from "./renderer.module.css";

const LazySceneCanvas = dynamic(
  () => import("./scene-canvas").then((mod) => mod.SceneCanvas),
  {
    ssr: false,
    loading: () => <RendererFallback status="loading" />,
  },
);

export type RendererHostProps = {
  controller: TimeController;
};

export function RendererHost({ controller }: RendererHostProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [state, dispatch] = useReducer(
    reduceRendererHostState,
    undefined,
    createInitialRendererHostState,
  );
  const [viewportSize, setViewportSize] = useState({
    width: 1024,
    height: 600,
    dpr: 1,
  });

  useEffect(() => {
    const hasWebGl =
      typeof window !== "undefined" &&
      typeof window.WebGLRenderingContext !== "undefined";

    if (!hasWebGl) {
      dispatch({
        type: "MARK_UNSUPPORTED",
        attempt: state.attempt,
        reason: "WebGLRenderingContext unavailable",
      });
      return;
    }

    if (state.status === "checking") {
      dispatch({ type: "START_LOAD", attempt: state.attempt });
    }
  }, [state.attempt, state.status]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof window === "undefined") return;

    const updateSize = () => {
      setViewportSize({
        width: el.clientWidth || 1024,
        height: el.clientHeight || 600,
        dpr: window.devicePixelRatio || 1,
      });
    };

    updateSize();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback((attempt: number) => {
    dispatch({ type: "MOUNT_READY", attempt });
  }, []);

  const handleContextLost = useCallback((attempt: number) => {
    dispatch({
      type: "CONTEXT_LOST",
      attempt,
      reason: "WebGL context lost",
    });
  }, []);

  const handleBoundaryError = useCallback(() => {
    dispatch({
      type: "MARK_FAILED",
      attempt: state.attempt,
      reason: "Renderer error",
    });
  }, [state.attempt]);

  const handleRetry = useCallback(() => {
    dispatch({ type: "RETRY_3D" });
  }, []);

  const handleToggleStatic = useCallback(() => {
    if (state.status === "static") {
      dispatch({ type: "RETRY_3D" });
    } else {
      dispatch({ type: "SWITCH_STATIC" });
    }
  }, [state.status]);

  const quality = resolveRenderQuality({
    devicePixelRatio: viewportSize.dpr,
    width: viewportSize.width,
    height: viewportSize.height,
  });

  const shouldRenderCanvas =
    state.status === "loading" || state.status === "ready";

  const showModeToggle =
    state.status === "ready" || state.status === "static";

  const statusText =
    state.status === "ready"
      ? "Architectural rendering preview"
      : "2D architectural fallback active";

  return (
    <div className={styles.host}>
      <div ref={viewportRef} className={styles.viewport}>
        {shouldRenderCanvas ? (
          <RendererErrorBoundary
            attempt={state.attempt}
            onError={handleBoundaryError}
            fallback={
              <RendererFallback status="failed" onRetry={handleRetry} />
            }
          >
            <LazySceneCanvas
              key={state.attempt}
              controller={controller}
              quality={quality}
              attempt={state.attempt}
              onReady={handleReady}
              onContextLost={handleContextLost}
            />
          </RendererErrorBoundary>
        ) : (
          <RendererFallback
            status={state.status}
            onRetry={
              state.status === "failed" || state.status === "context-lost"
                ? handleRetry
                : undefined
            }
          />
        )}
      </div>

      <div className={styles.statusBar}>
        <p className={styles.statusLabel}>{statusText}</p>
        {showModeToggle ? (
          <div className={styles.controls}>
            <Button
              variant="quiet"
              size="compact"
              aria-pressed={state.status === "static"}
              onClick={handleToggleStatic}
            >
              {state.status === "static" ? "Try 3D preview" : "2D static view"}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
