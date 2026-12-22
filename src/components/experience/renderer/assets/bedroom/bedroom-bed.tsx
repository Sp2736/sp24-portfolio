"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { BEDROOM_PALETTE, BEDROOM_TEXTURES } from "@/lib/experience/renderer/room/bedroom-profile";
import { texturedMaterialProps, useLocalTexture } from "../use-local-texture";

/**
 * Hero #1: Owner's actual double bed (1.60 x 1.08 x 2.10 m, headboard at -Z).
 * Original dark walnut/espresso platform, framed geometric headboard,
 * oversized cream/mauve roses on charcoal bedding, matching pillows, and
 * neatly laid folded burgundy/orange/plum throw blanket across the foot half.
 */
export function BedroomBedModel() {
  const roseTex = useLocalTexture(BEDROOM_TEXTURES.roseBedding, {
    repeatX: 1.35,
    repeatY: 1.65,
  });
  const pillowTex = useLocalTexture(BEDROOM_TEXTURES.roseBedding, {
    repeatX: 0.72,
    repeatY: 0.55,
  });
  const blanketTex = useLocalTexture(BEDROOM_TEXTURES.blanketWeave, {
    repeatX: 1.15,
    repeatY: 1.15,
  });

  const cordGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 1.07, -1.03),
      new THREE.Vector3(-0.34, 1.09, -0.96),
      new THREE.Vector3(-0.35, 0.86, -0.93),
      new THREE.Vector3(-0.36, 0.62, -0.82),
      new THREE.Vector3(-0.38, 0.55, -0.68),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.004, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      cordGeometry.dispose();
    };
  }, [cordGeometry]);

  const roseMat = texturedMaterialProps(roseTex, BEDROOM_PALETTE.quiltDarkGround);
  const pillowMat = texturedMaterialProps(pillowTex, BEDROOM_PALETTE.quiltDarkGround);
  const blanketMat = texturedMaterialProps(blanketTex, BEDROOM_PALETTE.blanketBurgundy);

  return (
    <group name="bedroom-double-bed">
      {/* Recessed low dark plinth base (Y: 0 -> 0.06) */}
      <mesh position={[0, 0.03, 0.01]}>
        <boxGeometry args={[1.52, 0.06, 1.92]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedDarkWalnut} roughness={0.6} />
      </mesh>

      {/* Solid espresso bed box frame (Y: 0.06 -> 0.35) */}
      <mesh position={[0, 0.205, 0.03]}>
        <boxGeometry args={[1.6, 0.29, 1.96]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedDarkWalnut} roughness={0.52} />
      </mesh>

      {/* Subtle footboard bevel cap */}
      <mesh position={[0, 0.36, 1.01]}>
        <boxGeometry args={[1.6, 0.03, 0.04]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedWoodBevel} roughness={0.55} />
      </mesh>

      {/* Broad dark framed headboard at rear -Z (Y: 0.06 -> 1.08) */}
      <mesh position={[0, 0.57, -0.99]}>
        <boxGeometry args={[1.6, 1.02, 0.09]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedDarkWalnut} roughness={0.5} />
      </mesh>
      {/* Headboard top rail bevel */}
      <mesh position={[0, 1.065, -0.99]}>
        <boxGeometry args={[1.6, 0.035, 0.105]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedWoodBevel} roughness={0.48} />
      </mesh>
      {/* Subtle geometric headboard recessed-style panel bars (matching A & B) */}
      {[-0.44, -0.18, 0.18, 0.44].map((x) => (
        <mesh key={x} position={[x, 0.84, -0.942]}>
          <boxGeometry args={[0.14, 0.14, 0.008]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.bedWoodBevel} roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, 0.72, -0.942]}>
        <boxGeometry args={[1.28, 0.018, 0.008]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.bedWoodBevel} roughness={0.58} />
      </mesh>

      {/* Plush mattress wrapped in original rose-on-charcoal bedding (Y: 0.35 -> 0.54) */}
      <mesh position={[0, 0.445, 0.02]}>
        <boxGeometry args={[1.54, 0.19, 1.9]} />
        <meshStandardMaterial key={roseTex ? "rose-tex" : "rose-solid"} {...roseMat} roughness={0.94} metalness={0} />
      </mesh>

      {/* Matching rose pillows angled organically near headboard */}
      <mesh position={[-0.36, 0.6, -0.71]} rotation={[0.1, 0.08, -0.02]}>
        <boxGeometry args={[0.58, 0.12, 0.38]} />
        <meshStandardMaterial key={pillowTex ? "p1-tex" : "p1-solid"} {...pillowMat} roughness={0.95} />
      </mesh>
      <mesh position={[0.37, 0.6, -0.7]} rotation={[0.08, -0.07, 0.02]}>
        <boxGeometry args={[0.58, 0.12, 0.38]} />
        <meshStandardMaterial key={pillowTex ? "p2-tex" : "p2-solid"} {...pillowMat} roughness={0.95} />
      </mesh>
      {/* Small muted dark brown cloth draped over left pillow (Photo A detail) */}
      <mesh position={[-0.4, 0.675, -0.73]} rotation={[0.05, 0.25, -0.08]}>
        <boxGeometry args={[0.24, 0.04, 0.18]} />
        <meshStandardMaterial color="#4B3831" roughness={0.95} />
      </mesh>

      {/* Neatly laid, folded throw blanket covering the foot half of the bed */}
      <group name="bedroom-folded-blanket">
        <mesh position={[0, 0.554, 0.48]}>
          <boxGeometry args={[1.56, 0.028, 1.0]} />
          <meshStandardMaterial key={blanketTex ? "b1-tex" : "b1-solid"} {...blanketMat} roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.578, 0.06]}>
          <boxGeometry args={[1.56, 0.022, 0.16]} />
          <meshStandardMaterial key={blanketTex ? "b2-tex" : "b2-solid"} {...blanketMat} roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.568, -0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.021, 0.021, 1.56, 10]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.blanketBurgundy} roughness={0.96} />
        </mesh>
        <mesh position={[-0.784, 0.47, 0.48]}>
          <boxGeometry args={[0.028, 0.19, 1.0]} />
          <meshStandardMaterial key={blanketTex ? "b3-tex" : "b3-solid"} {...blanketMat} roughness={0.96} />
        </mesh>
        <mesh position={[0.784, 0.47, 0.48]}>
          <boxGeometry args={[0.028, 0.19, 1.0]} />
          <meshStandardMaterial key={blanketTex ? "b4-tex" : "b4-solid"} {...blanketMat} roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.47, 0.984]}>
          <boxGeometry args={[1.596, 0.19, 0.028]} />
          <meshStandardMaterial key={blanketTex ? "b5-tex" : "b5-solid"} {...blanketMat} roughness={0.96} />
        </mesh>
        <mesh position={[-0.78, 0.556, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 1.0, 8]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.blanketBurgundy} roughness={0.96} />
        </mesh>
        <mesh position={[0.78, 0.556, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 1.0, 8]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.blanketBurgundy} roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.556, 0.98]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 1.56, 8]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.blanketBurgundy} roughness={0.96} />
        </mesh>
      </group>

      {/* Thin white charging cord draped over headboard edge (Photos A & B) */}
      <mesh geometry={cordGeometry}>
        <meshStandardMaterial color="#DFDDD5" roughness={0.65} />
      </mesh>
    </group>
  );
}
