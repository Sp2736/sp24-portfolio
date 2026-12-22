"use client";

import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type LocalTextureOptions = Readonly<{
  repeatX?: number;
  repeatY?: number;
  anisotropy?: number;
  srgb?: boolean;
}>;

/**
 * Demand-mode-safe, Strict-Mode-safe local texture hook for R3F.
 *
 * Prevents three classic WebGL/R3F bugs across all rooms (present & future):
 * 1. Returns `null` while loading (never an empty black Texture).
 * 2. Calls R3F `invalidate()` inside `onLoad` so `frameloop="demand"` always
 *    repaints the moment a PNG finishes decoding on refresh/reload/chapter swap.
 * 3. Creates and disposes the Texture strictly inside one `useEffect`
 *    lifecycle (immune to React 18/19 Strict Mode memo-disposal blackouts).
 */
export function useLocalTexture(
  url: string,
  options: LocalTextureOptions = {},
): THREE.Texture | null {
  const invalidate = useThree((state) => state.invalidate);
  const repeatX = options.repeatX ?? 1;
  const repeatY = options.repeatY ?? 1;
  const anisotropy = options.anisotropy ?? 4;
  const srgb = options.srgb ?? true;

  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadedTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      url,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        if (repeatX !== 1 || repeatY !== 1) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeatX, repeatY);
        } else {
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
        }
        tex.anisotropy = anisotropy;
        tex.needsUpdate = true;

        loadedTex = tex;
        setTexture(tex);
        invalidate();
      },
      undefined,
      () => {
        if (!cancelled) {
          setTexture(null);
          invalidate();
        }
      },
    );

    return () => {
      cancelled = true;
      if (loadedTex) {
        loadedTex.dispose();
        loadedTex = null;
      }
    };
  }, [anisotropy, invalidate, repeatX, repeatY, srgb, url]);

  return texture;
}

/**
 * Helper returning safe `{ map, color }` props for `meshStandardMaterial` so
 * a texture displays at true brightness once loaded and falls back to a solid
 * matching color while loading or on error (never pure black).
 */
export function texturedMaterialProps(
  texture: THREE.Texture | null,
  fallbackColor: string,
): { map?: THREE.Texture; color: string } {
  if (texture) {
    return { map: texture, color: "#ffffff" };
  }
  return { color: fallbackColor };
}
