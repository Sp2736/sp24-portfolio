"use client";

import type * as THREE from "three";
import { COMMUTE_PALETTE } from "@/lib/experience/renderer/room/commute-profile";

export type CoachSeatProps = {
  quiltTexture: THREE.Texture | null;
};

/**
 * Reusable high-backed coach seat (local forward = +Z, rotated +PI/2 around Y
 * inside the row to face +X forward down the bus cabin).
 * Envelope: W 0.43 x H 1.38 x D 0.63 m, floor bottom-center pivot Y = 0.
 */
export function CoachSeat({ quiltTexture }: CoachSeatProps) {
  return (
    <group name="coach-seat">
      {/* Grounded structural pedestal & base plate (Y: 0 -> 0.37) */}
      <mesh position={[0, 0.02, -0.02]}>
        <boxGeometry args={[0.26, 0.04, 0.36]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.trimMetal} roughness={0.44} metalness={0.68} />
      </mesh>
      <mesh position={[0, 0.2, -0.04]}>
        <boxGeometry args={[0.22, 0.32, 0.28]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.seatCharcoal} roughness={0.76} />
      </mesh>

      {/* Seat cushion (Y: 0.36 -> 0.47, Z: -0.22 -> +0.26) */}
      <mesh position={[0, 0.415, 0.02]}>
        <boxGeometry args={[0.39, 0.11, 0.48]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.seatCharcoal} roughness={0.74} />
      </mesh>
      {/* Front cushion nose roll */}
      <mesh position={[0, 0.415, 0.26]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.39, 10]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.seatSide} roughness={0.68} />
      </mesh>

      {/* High backrest outer moulded shell (Y: 0.44 -> 1.36, Z: -0.28 -> -0.18) */}
      <mesh position={[0, 0.9, -0.23]}>
        <boxGeometry args={[0.41, 0.92, 0.095]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.seatCharcoal} roughness={0.74} />
      </mesh>
      {/* Softly rounded headrest crest */}
      <mesh position={[0, 1.35, -0.23]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.37, 10]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.seatSide} roughness={0.68} />
      </mesh>

      {/* Raised dark side bolsters */}
      {[-0.185, 0.185].map((x) => (
        <mesh key={x} position={[x, 0.88, -0.175]}>
          <boxGeometry args={[0.04, 0.78, 0.06]} />
          <meshStandardMaterial color={COMMUTE_PALETTE.seatSide} roughness={0.66} />
        </mesh>
      ))}

      {/* Diamond-quilted dark upholstery insert on front lower/mid backrest */}
      <mesh position={[0, 0.76, -0.176]}>
        <boxGeometry args={[0.31, 0.5, 0.022]} />
        <meshStandardMaterial
          key={quiltTexture ? "qf-tex" : "qf-solid"}
          map={quiltTexture ?? undefined}
          color={quiltTexture ? "#ffffff" : COMMUTE_PALETTE.quiltPanel}
          roughness={0.82}
        />
      </mesh>
      {/* Diamond quilt accent panel on seat rear face too (matching C1 aisle view!) */}
      <mesh position={[0, 0.82, -0.284]}>
        <boxGeometry args={[0.34, 0.58, 0.014]} />
        <meshStandardMaterial
          key={quiltTexture ? "qr-tex" : "qr-solid"}
          map={quiltTexture ?? undefined}
          color={quiltTexture ? "#ffffff" : COMMUTE_PALETTE.quiltPanel}
          roughness={0.84}
        />
      </mesh>

      {/* Unmistakable warm orange-red headrest flap/cover with light piping */}
      <mesh position={[0, 1.18, -0.168]}>
        <boxGeometry args={[0.32, 0.3, 0.028]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.headrestRed} roughness={0.72} />
      </mesh>
      {/* Headrest upper wrap flap visible from rear/side */}
      <mesh position={[0, 1.31, -0.23]}>
        <boxGeometry args={[0.33, 0.08, 0.13]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.headrestRed} roughness={0.72} />
      </mesh>
      {/* Subtle lighter piping strips */}
      <mesh position={[-0.16, 1.18, -0.153]}>
        <boxGeometry args={[0.012, 0.29, 0.01]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.headrestEdge} roughness={0.7} />
      </mesh>
      <mesh position={[0.16, 1.18, -0.153]}>
        <boxGeometry args={[0.012, 0.29, 0.01]} />
        <meshStandardMaterial color={COMMUTE_PALETTE.headrestEdge} roughness={0.7} />
      </mesh>

      {/* Slim armrests with metallic side trim */}
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, 0.64, 0.02]}>
          <mesh>
            <boxGeometry args={[0.032, 0.035, 0.28]} />
            <meshStandardMaterial color={COMMUTE_PALETTE.armrestMatte} roughness={0.82} />
          </mesh>
          <mesh position={[x > 0 ? 0.012 : -0.012, -0.08, -0.08]}>
            <boxGeometry args={[0.014, 0.16, 0.03]} />
            <meshStandardMaterial color={COMMUTE_PALETTE.trimMetal} roughness={0.4} metalness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
