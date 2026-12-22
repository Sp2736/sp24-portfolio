"use client";

import { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import type {
  AssetNormalizationSpec,
  PilotFallbackKey,
} from "@/lib/experience/renderer/assets";
import { AssetFallback } from "./asset-fallback";
import { useAssetCache } from "./asset-provider";

export type ModelInstanceProps = {
  localPath: string;
  normalization: AssetNormalizationSpec;
  fallbackKey: PilotFallbackKey;
};

export function ModelInstance({
  localPath,
  normalization,
  fallbackKey,
}: ModelInstanceProps) {
  const cache = useAssetCache();
  const invalidate = useThree((state) => state.invalidate);
  const [loadedGltf, setLoadedGltf] = useState<GLTF | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!cache) return;
    let active = true;

    cache.acquire(localPath).then(
      (gltf) => {
        if (!active) return;
        setLoadedGltf(gltf);
        setFailed(false);
        invalidate();
      },
      () => {
        if (!active) return;
        setLoadedGltf(null);
        setFailed(true);
        invalidate();
      },
    );

    return () => {
      active = false;
      cache.release(localPath);
    };
  }, [cache, invalidate, localPath]);

  const clonedScene = useMemo(() => {
    if (!loadedGltf) return null;
    return loadedGltf.scene.clone(true);
  }, [loadedGltf]);

  if (failed || !clonedScene) {
    return <AssetFallback fallbackKey={fallbackKey} />;
  }

  return (
    <group
      position={[...normalization.translation]}
      rotation={[...normalization.preRotation]}
      scale={[
        normalization.uniformScale,
        normalization.uniformScale,
        normalization.uniformScale,
      ]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}
