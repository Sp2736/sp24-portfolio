"use client";

import { WORKSPACE_CHAIR_POS } from "@/lib/experience/renderer/assets/workspace-layout";
import { WORKSPACE_PALETTE } from "@/lib/experience/renderer/room/workspace-profile";

const STAR_ANGLES = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);

/**
 * Owner's black ergonomic mesh swivel chair (distinct from lab burgundy chair):
 * - 5-star rolling caster base grounded strictly at Y = 0
 * - Thick dark padded seat cushion (top Y = 0.48)
 * - Sculpted charcoal open-mesh backrest frame with silver-grey inset accents
 * - Curved dark armrests, empty default as photographed
 */
export function WorkspaceOfficeChair() {
  return (
    <group
      name="workspace-office-chair"
      position={[...WORKSPACE_CHAIR_POS]}
      // Faces -X toward the white desk
      rotation={[0, Math.PI / 2, 0]}
    >
      {/* 5-star base */}
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.048, 0.056, 0.06, 10]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.chairCaster}
          roughness={0.65}
          metalness={0.08}
        />
      </mesh>
      {STAR_ANGLES.map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.06, 0.15]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[0.036, 0.028, 0.3]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.chairCaster}
              roughness={0.65}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, 0.028, 0.295]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.04, 10]} />
            <meshStandardMaterial color="#18191A" roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Central gas lift */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.026, 0.03, 0.34, 10]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.chairFrame}
          roughness={0.5}
          metalness={0.35}
        />
      </mesh>

      {/* Dark padded seat cushion (top Y = 0.48) */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.5, 0.06, 0.47]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.chairSeat}
          roughness={0.9}
        />
      </mesh>

      {/* Sculpted charcoal mesh backrest frame (+Z rear) */}
      <group position={[0, 0.77, 0.23]} rotation={[-0.12, 0, 0]}>
        {/* Outer frame left/right/top/bottom rails */}
        <mesh position={[-0.21, 0, 0]}>
          <boxGeometry args={[0.045, 0.54, 0.034]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.chairFrame}
            roughness={0.67}
          />
        </mesh>
        <mesh position={[0.21, 0, 0]}>
          <boxGeometry args={[0.045, 0.54, 0.034]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.chairFrame}
            roughness={0.67}
          />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[0.44, 0.044, 0.034]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.chairFrame}
            roughness={0.67}
          />
        </mesh>
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[0.44, 0.044, 0.034]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.chairFrame}
            roughness={0.67}
          />
        </mesh>
        {/* Subtle silver-grey inset strips on outer frame (matching W1!) */}
        {[-0.215, 0.215].map((sx) => (
          <mesh key={sx} position={[sx, -0.04, 0.02]}>
            <boxGeometry args={[0.018, 0.2, 0.008]} />
            <meshStandardMaterial color="#8E9296" roughness={0.42} metalness={0.4} />
          </mesh>
        ))}
        {/* Charcoal translucent-style mesh panel */}
        <mesh position={[0, 0.005, 0]}>
          <planeGeometry args={[0.38, 0.48]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.chairMesh}
            roughness={0.88}
            transparent
            opacity={0.86}
          />
        </mesh>
        {/* Curved lumbar bridge */}
        <mesh position={[0, -0.08, 0.02]}>
          <boxGeometry args={[0.4, 0.055, 0.018]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.chairFrame}
            roughness={0.67}
          />
        </mesh>
      </group>

      {/* Curved black armrests (top Y = 0.67, cleanly clear of desktop Y = 0.76) */}
      {[-0.275, 0.275].map((ax) => (
        <group key={ax} position={[ax, 0, 0]}>
          <mesh position={[0, 0.56, 0.04]}>
            <boxGeometry args={[0.032, 0.22, 0.045]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.chairFrame}
              roughness={0.67}
            />
          </mesh>
          <mesh position={[0, 0.665, -0.01]}>
            <boxGeometry args={[0.068, 0.028, 0.28]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.chairArm}
              roughness={0.65}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
