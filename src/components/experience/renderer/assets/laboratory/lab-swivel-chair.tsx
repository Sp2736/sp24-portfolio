"use client";

import { LABORATORY_PALETTE } from "@/lib/experience/renderer/room/laboratory-profile";

const STAR_ANGLES = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);

export type LabSwivelChairProps = {
  position?: readonly [number, number, number];
  rotationY?: number;
  name?: string;
};

/**
 * Signature L1 maroon/burgundy upholstered swivel chair:
 * - 5-star nylon rolling base with 5 grounded caster wheels (Y = 0)
 * - Dark metallic gas-lift column
 * - Contoured matte black under-shell + burgundy seat cushion (top Y = 0.47)
 * - Rounded backrest with burgundy front cushion & black rear shell (+Z side)
 * - Curved matte black armrests clear of Y = 0.75 desktop
 */
export function LabSwivelChair({
  position = [0, 0, 0],
  rotationY = 0,
  name = "lab-swivel-chair",
}: LabSwivelChairProps) {
  return (
    <group name={name} position={[...position]} rotation={[0, rotationY, 0]}>
      {/* 5-star base hub & radial legs with grounded dual-wheel casters */}
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.045, 0.052, 0.06, 10]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.chairCaster}
          roughness={0.68}
          metalness={0.12}
        />
      </mesh>
      {STAR_ANGLES.map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.06, 0.14]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[0.032, 0.026, 0.28]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.chairCaster}
              roughness={0.7}
              metalness={0.1}
            />
          </mesh>
          {/* Caster wheel touching floor strictly at Y = 0 */}
          <mesh position={[0, 0.026, 0.275]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 0.038, 10]} />
            <meshStandardMaterial
              color="#17191A"
              roughness={0.76}
              metalness={0.05}
            />
          </mesh>
        </group>
      ))}

      {/* Central gas-lift column */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.024, 0.028, 0.32, 10]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.chairColumn}
          roughness={0.37}
          metalness={0.42}
        />
      </mesh>

      {/* Dark plastic seat base shell */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.46, 0.04, 0.44]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.chairShell}
          roughness={0.76}
        />
      </mesh>

      {/* Rich burgundy maroon upholstered seat cushion (top Y = 0.47) */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.47, 0.045, 0.45]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.chairFabric}
          roughness={0.9}
        />
      </mesh>

      {/* Backrest support spine connecting under-seat to rear shell (+Z) */}
      <mesh position={[0, 0.56, 0.22]} rotation={[0.16, 0, 0]}>
        <boxGeometry args={[0.08, 0.32, 0.032]} />
        <meshStandardMaterial
          color={LABORATORY_PALETTE.chairShell}
          roughness={0.74}
        />
      </mesh>

      {/* Backrest reclined ~8 deg rearward (+Z): burgundy front + black rear shell */}
      <group position={[0, 0.78, 0.215]} rotation={[-0.14, 0, 0]}>
        <mesh position={[0, 0, 0.018]}>
          <boxGeometry args={[0.44, 0.42, 0.028]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.chairShell}
            roughness={0.76}
          />
        </mesh>
        {/* Subtle vertical ribs on black back shell */}
        {[-0.11, 0, 0.11].map((rx) => (
          <mesh key={rx} position={[rx, 0, 0.035]}>
            <boxGeometry args={[0.024, 0.34, 0.01]} />
            <meshStandardMaterial color="#1F2122" roughness={0.72} />
          </mesh>
        ))}
        {/* Burgundy cushioned front pad facing monitor (-Z) */}
        <mesh position={[0, 0, -0.012]}>
          <boxGeometry args={[0.43, 0.4, 0.036]} />
          <meshStandardMaterial
            color={LABORATORY_PALETTE.chairFabric}
            roughness={0.89}
          />
        </mesh>
      </group>

      {/* Side matte black armrests (top Y = 0.65, cleanly below desktop Y = 0.75) */}
      {[-0.255, 0.255].map((ax) => (
        <group key={ax} position={[ax, 0, 0.01]}>
          <mesh position={[0, 0.535, 0.03]}>
            <boxGeometry args={[0.028, 0.21, 0.038]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.chairArm}
              roughness={0.67}
            />
          </mesh>
          <mesh position={[0, 0.645, -0.01]}>
            <boxGeometry args={[0.056, 0.026, 0.26]} />
            <meshStandardMaterial
              color={LABORATORY_PALETTE.chairArm}
              roughness={0.65}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
