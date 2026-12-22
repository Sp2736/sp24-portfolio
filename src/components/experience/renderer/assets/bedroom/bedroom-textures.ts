"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { BEDROOM_TEXTURES } from "@/lib/experience/renderer/room/bedroom-profile";

export type BedroomTextureSet = Readonly<{
  roseBedding: THREE.Texture;
  blanketWeave: THREE.Texture;
  ivoryTile: THREE.Texture;
  clockFace: THREE.Texture;
  chestCloth: THREE.Texture;
}>;

function loadConfiguredTexture(
  loader: THREE.TextureLoader,
  url: string,
  repeatX: number,
  repeatY: number,
): THREE.Texture {
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads original derived bedroom PNG textures once per mounted component
 * tree and disposes them cleanly on unmount. Zero external network requests.
 */
export function useBedroomTextures(): BedroomTextureSet {
  const textures = useMemo<BedroomTextureSet>(() => {
    const loader = new THREE.TextureLoader();
    return {
      roseBedding: loadConfiguredTexture(loader, BEDROOM_TEXTURES.roseBedding, 1.35, 1.65),
      blanketWeave: loadConfiguredTexture(loader, BEDROOM_TEXTURES.blanketWeave, 1.2, 1.2),
      ivoryTile: loadConfiguredTexture(loader, BEDROOM_TEXTURES.ivoryTile, 3.45 / 0.6, 3.65 / 0.6),
      clockFace: loadConfiguredTexture(loader, BEDROOM_TEXTURES.clockFace, 1, 1),
      chestCloth: loadConfiguredTexture(loader, BEDROOM_TEXTURES.chestCloth, 1, 1),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.roseBedding.dispose();
      textures.blanketWeave.dispose();
      textures.ivoryTile.dispose();
      textures.clockFace.dispose();
      textures.chestCloth.dispose();
    };
  }, [textures]);

  return textures;
}
