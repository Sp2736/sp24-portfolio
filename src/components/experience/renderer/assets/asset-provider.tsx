"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  createAssetCacheController,
  type AssetCacheController,
} from "@/lib/experience/renderer/assets";

function disposeGltfResources(gltf: GLTF): void {
  const seen = new Set<unknown>();
  gltf.scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry && !seen.has(obj.geometry)) {
        seen.add(obj.geometry);
        obj.geometry.dispose();
      }
      const materials = Array.isArray(obj.material)
        ? obj.material
        : obj.material
          ? [obj.material]
          : [];
      for (const mat of materials) {
        if (!seen.has(mat)) {
          seen.add(mat);
          mat.dispose();
        }
      }
    }
  });
}

const AssetCacheContext = createContext<AssetCacheController<GLTF> | null>(
  null,
);

export type AssetProviderProps = {
  children: ReactNode;
};

export function AssetProvider({ children }: AssetProviderProps) {
  const [cache] = useState<AssetCacheController<GLTF>>(() => {
    const loader = new GLTFLoader();
    return createAssetCacheController<GLTF>(
      (localPath) =>
        new Promise<GLTF>((resolve, reject) => {
          loader.load(
            localPath,
            (gltf) => resolve(gltf),
            undefined,
            (err) => reject(err instanceof Error ? err : new Error(String(err))),
          );
        }),
      disposeGltfResources,
    );
  });

  useEffect(() => {
    return () => {
      cache.dispose();
    };
  }, [cache]);

  return (
    <AssetCacheContext.Provider value={cache}>
      {children}
    </AssetCacheContext.Provider>
  );
}

export function useAssetCache(): AssetCacheController<GLTF> | null {
  return useContext(AssetCacheContext);
}
