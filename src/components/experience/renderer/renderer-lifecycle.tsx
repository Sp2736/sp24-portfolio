"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";

export type RendererLifecycleProps = {
  attempt: number;
  onContextLost: (attempt: number) => void;
};

export function RendererLifecycle({
  attempt,
  onContextLost,
}: RendererLifecycleProps) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;
    const canvas = gl.domElement;

    const handleContextLost = () => {
      if (!activeRef.current) return;
      onContextLost(attempt);
    };

    const handleVisibilityChange = () => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "visible" &&
        activeRef.current
      ) {
        invalidate();
      }
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      activeRef.current = false;
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      if (typeof document !== "undefined") {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange,
        );
      }
    };
  }, [attempt, gl, invalidate, onContextLost]);

  return null;
}
