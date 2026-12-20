export type RendererStatus =
  | "checking"
  | "loading"
  | "ready"
  | "unsupported"
  | "failed"
  | "context-lost"
  | "static";

export type FitInput = Readonly<{
  projectedWidth: number;
  projectedHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  paddingFactor: number;
}>;

export type FitResult = Readonly<{
  viewWidth: number;
  viewHeight: number;
  aspect: number;
}>;

export type RenderQualityInput = Readonly<{
  devicePixelRatio: number;
  width: number;
  height: number;
}>;

export type RenderQuality = Readonly<{
  dpr: number;
  antialias: boolean;
  shadows: boolean;
}>;

export type RendererHostState = Readonly<{
  status: RendererStatus;
  attempt: number;
  reason?: string;
}>;

export type RendererHostEvent =
  | Readonly<{ type: "START_LOAD"; attempt: number }>
  | Readonly<{ type: "MOUNT_READY"; attempt: number }>
  | Readonly<{ type: "MARK_UNSUPPORTED"; attempt: number; reason?: string }>
  | Readonly<{ type: "MARK_FAILED"; attempt: number; reason?: string }>
  | Readonly<{ type: "CONTEXT_LOST"; attempt: number; reason?: string }>
  | Readonly<{ type: "SWITCH_STATIC" }>
  | Readonly<{ type: "RETRY_3D" }>;
