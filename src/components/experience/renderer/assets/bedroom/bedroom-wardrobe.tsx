"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { BEDROOM_PALETTE } from "@/lib/experience/renderer/room/bedroom-profile";

/**
 * Hero #2: Owner's tall dark wine-espresso wardrobe (1.26 x 2.10 x 0.58 m, front +Z).
 * Features left door triple-square & triple-bar inset outlines, twin brushed-silver
 * bar handles and round lock discs, custom wavy/scalloped left-edge vertical mirror
 * proxy (no private reflection!), and three lower right drawers with round silver knobs.
 */
export function BedroomWardrobeModel() {
  const mirrorGeometry = useMemo(() => {
    const w = 0.37;
    const h = 1.24;
    const xRight = w / 2;
    const xLeftBase = -w / 2;

    const shape = new THREE.Shape();
    shape.moveTo(xRight, -h / 2);
    shape.lineTo(xRight, h / 2);
    shape.lineTo(xLeftBase, h / 2);

    // Smooth scalloped/wavy left boundary observed in Photos A & B
    const steps = 28;
    const waves = 4.5;
    const amp = 0.024;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const y = h / 2 - t * h;
      const x = xLeftBase + Math.sin(t * Math.PI * 2 * waves) * amp;
      shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.01,
      bevelEnabled: false,
      curveSegments: 8,
    });
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      mirrorGeometry.dispose();
    };
  }, [mirrorGeometry]);

  return (
    <group name="bedroom-wardrobe">
      {/* Recessed floor plinth (Y: 0 -> 0.06) */}
      <mesh position={[0, 0.03, -0.01]}>
        <boxGeometry args={[1.2, 0.06, 0.52]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.wardrobeLaminate} roughness={0.55} />
      </mesh>

      {/* Main tall dark wine-espresso laminate carcass (Y: 0.06 -> 2.06) */}
      <mesh position={[0, 1.06, -0.015]}>
        <boxGeometry args={[1.24, 2.0, 0.53]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.wardrobeLaminate} roughness={0.46} />
      </mesh>

      {/* Projecting dark top cap (Y: 2.06 -> 2.10, depth includes modest front lip) */}
      <mesh position={[0, 2.08, 0.0]}>
        <boxGeometry args={[1.26, 0.04, 0.58]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.wardrobeEdge} roughness={0.48} />
      </mesh>

      {/* Subtle central vertical door seam gap indicator */}
      <mesh position={[0, 1.06, 0.252]}>
        <boxGeometry args={[0.008, 1.98, 0.006]} />
        <meshStandardMaterial color="#120C12" roughness={0.75} />
      </mesh>

      {/* Left door: 3 vertically stacked square recessed/outlined accents (Photos A & B) */}
      {[1.54, 1.32, 1.1].map((y) => (
        <group key={y} position={[-0.31, y, 0.252]}>
          <mesh position={[0, 0.065, 0]}>
            <boxGeometry args={[0.14, 0.012, 0.006]} />
            <meshStandardMaterial color="#3F2E38" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.065, 0]}>
            <boxGeometry args={[0.14, 0.012, 0.006]} />
            <meshStandardMaterial color="#3F2E38" roughness={0.5} />
          </mesh>
          <mesh position={[-0.065, 0, 0]}>
            <boxGeometry args={[0.012, 0.14, 0.006]} />
            <meshStandardMaterial color="#3F2E38" roughness={0.5} />
          </mesh>
          <mesh position={[0.065, 0, 0]}>
            <boxGeometry args={[0.012, 0.14, 0.006]} />
            <meshStandardMaterial color="#3F2E38" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Left door: 3 narrow horizontal lower accent bars (Photos A & B) */}
      {[0.68, 0.56, 0.44].map((y) => (
        <mesh key={y} position={[-0.47, y, 0.252]}>
          <boxGeometry args={[0.24, 0.014, 0.006]} />
          <meshStandardMaterial color="#3F2E38" roughness={0.5} />
        </mesh>
      ))}

      {/* Twin vertical brushed-silver pull handles near central seam */}
      {[-0.055, 0.055].map((x) => (
        <group key={x} position={[x, 1.18, 0.275]}>
          <mesh>
            <boxGeometry args={[0.02, 0.34, 0.016]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.28} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.12, -0.015]}>
            <boxGeometry args={[0.016, 0.016, 0.024]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.32} metalness={0.85} />
          </mesh>
          <mesh position={[0, -0.12, -0.015]}>
            <boxGeometry args={[0.016, 0.016, 0.024]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.32} metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Twin round silver lock discs below handles */}
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} position={[x, 0.92, 0.256]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.012, 14]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.3} metalness={0.9} />
        </mesh>
      ))}

      {/* Right door integrated wavy-edge vertical mirror proxy (neutral, privacy-safe!) */}
      <mesh geometry={mirrorGeometry} position={[0.37, 1.38, 0.25]}>
        <meshStandardMaterial
          color={BEDROOM_PALETTE.mirrorProxy}
          emissive="#98A2A6"
          emissiveIntensity={0.22}
          roughness={0.2}
          metalness={0.35}
        />
      </mesh>

      {/* Lower right stacked 3-drawer section with 3 small round silver knobs */}
      {[0.58, 0.4, 0.22].map((y) => (
        <group key={y}>
          <mesh position={[0.31, y - 0.08, 0.252]}>
            <boxGeometry args={[0.58, 0.008, 0.006]} />
            <meshStandardMaterial color="#120C12" roughness={0.75} />
          </mesh>
          <mesh position={[0.36, y, 0.268]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.024, 12]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.3} metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
