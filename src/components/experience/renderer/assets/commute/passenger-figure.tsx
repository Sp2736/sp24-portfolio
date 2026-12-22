"use client";

import type { PassengerSpec } from "@/lib/experience/renderer/assets/commute-passengers";

export type PassengerFigureProps = {
  spec: PassengerSpec;
};

/**
 * Original anonymous low-poly stylized passenger figure.
 * Local coordinates align with CoachSeat (forward +Z, cushion top Y = 0.47,
 * backrest top Y = 1.38).
 */
export function PassengerFigure({ spec }: PassengerFigureProps) {
  const { activity, skinColor, hairColor, shirtColor, trouserColor } = spec;

  if (activity === "kneeling-back") {
    // Both knees resting on own cushion (Y=0.47), torso turned 180° facing -Z
    // (maps to -X rearward in bus!), forearms resting on backrest top (Y=1.38).
    return (
      <group name={`actor-${spec.actorId}`} position={[0, 0.47, 0.04]} rotation={[0, Math.PI, 0]}>
        {/* Lower legs folded backward behind knees on cushion */}
        {[-0.085, 0.085].map((x) => (
          <group key={x} position={[x, 0.05, 0]}>
            <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.048, 0.042, 0.28, 8]} />
              <meshStandardMaterial color={trouserColor} roughness={0.86} />
            </mesh>
            {/* Knees / thighs upright */}
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.055, 0.05, 0.34, 8]} />
              <meshStandardMaterial color={trouserColor} roughness={0.86} />
            </mesh>
          </group>
        ))}

        {/* Torso elevated so forearms rest cleanly over seatback top */}
        <mesh position={[0, 0.56, 0.08]} rotation={[0.16, 0, 0]}>
          <boxGeometry args={[0.3, 0.4, 0.18]} />
          <meshStandardMaterial color={shirtColor} roughness={0.88} />
        </mesh>

        {/* Forearms supported on backrest top (Y_world ~ 1.38 -> local Y ~ 0.91) */}
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.78, 0.22]} rotation={[1.25, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.032, 0.28, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.88} />
          </mesh>
        ))}

        {/* Head clearly above seatback facing friend row behind */}
        <group position={[0, 0.91, 0.14]} rotation={[0.08, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.105, 12, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.045, -0.015]}>
            <sphereGeometry args={[0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={hairColor} roughness={0.9} />
          </mesh>
        </group>
      </group>
    );
  }

  // Standard seated posture (cushion top Y = 0.47, shins drop into own footwell)
  const headTiltZ = activity === "sleeping" ? 0.2 : 0;
  const headTiltX = activity === "reading" ? 0.28 : activity === "sleeping" ? 0.14 : 0;
  const headYawY = activity === "talking" ? 0.22 : 0;

  return (
    <group name={`actor-${spec.actorId}`} position={[0, 0.47, -0.02]}>
      {/* Pelvis / thighs resting on cushion */}
      <mesh position={[0, 0.06, 0.08]}>
        <boxGeometry args={[0.26, 0.11, 0.28]} />
        <meshStandardMaterial color={trouserColor} roughness={0.86} />
      </mesh>
      {/* Shins dropping to floor Y=0 (local Y: -0.47 -> 0.05) */}
      {[-0.08, 0.08].map((x) => (
        <group key={x} position={[x, -0.18, 0.22]}>
          <mesh>
            <cylinderGeometry args={[0.048, 0.042, 0.42, 8]} />
            <meshStandardMaterial color={trouserColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.24, 0.05]}>
            <boxGeometry args={[0.085, 0.06, 0.17]} />
            <meshStandardMaterial color="#1F2022" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Torso */}
      <mesh position={[0, 0.34, -0.03]}>
        <boxGeometry args={[0.29, 0.42, 0.17]} />
        <meshStandardMaterial color={shirtColor} roughness={0.88} />
      </mesh>

      {/* Arms tailored to activity */}
      {activity === "reading" ? (
        <>
          {[-0.14, 0.14].map((x) => (
            <mesh key={x} position={[x, 0.28, 0.12]} rotation={[1.05, 0, 0]}>
              <cylinderGeometry args={[0.034, 0.03, 0.26, 8]} />
              <meshStandardMaterial color={shirtColor} roughness={0.88} />
            </mesh>
          ))}
          {/* Open V-shaped book held cleanly in hands */}
          <group name={`book-${spec.actorId}`} position={[0, 0.32, 0.24]} rotation={[-0.45, 0, 0]}>
            <mesh position={[-0.052, 0, 0]} rotation={[0, 0.28, 0]}>
              <boxGeometry args={[0.105, 0.145, 0.014]} />
              <meshStandardMaterial color="#EDE6D6" roughness={0.92} />
            </mesh>
            <mesh position={[0.052, 0, 0]} rotation={[0, -0.28, 0]}>
              <boxGeometry args={[0.105, 0.145, 0.014]} />
              <meshStandardMaterial color="#EDE6D6" roughness={0.92} />
            </mesh>
          </group>
        </>
      ) : activity === "talking" ? (
        <>
          <mesh position={[-0.17, 0.26, 0.06]} rotation={[0.7, 0, 0.18]}>
            <cylinderGeometry args={[0.034, 0.03, 0.28, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.88} />
          </mesh>
          <mesh position={[0.18, 0.34, 0.13]} rotation={[1.25, 0, -0.28]}>
            <cylinderGeometry args={[0.034, 0.03, 0.26, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.88} />
          </mesh>
        </>
      ) : (
        <>
          {[-0.16, 0.16].map((x) => (
            <mesh key={x} position={[x, 0.22, 0.05]} rotation={[0.78, 0, 0]}>
              <cylinderGeometry args={[0.034, 0.03, 0.27, 8]} />
              <meshStandardMaterial color={shirtColor} roughness={0.88} />
            </mesh>
          ))}
        </>
      )}

      {/* Head & hair */}
      <group position={[0, 0.67, -0.02]} rotation={[headTiltX, headYawY, headTiltZ]}>
        <mesh>
          <sphereGeometry args={[0.105, 12, 10]} />
          <meshStandardMaterial color={skinColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.045, -0.012]}>
          <sphereGeometry args={[0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>

        {/* Fitted headphones for music listeners */}
        {activity === "music" ? (
          <group name={`headphones-${spec.actorId}`}>
            <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0.015, 0]}>
              <torusGeometry args={[0.112, 0.01, 6, 16, Math.PI]} />
              <meshStandardMaterial color="#1E2125" roughness={0.5} metalness={0.3} />
            </mesh>
            {[-0.108, 0.108].map((hx) => (
              <mesh key={hx} position={[hx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.036, 0.036, 0.024, 10]} />
                <meshStandardMaterial color="#2C3036" roughness={0.52} metalness={0.25} />
              </mesh>
            ))}
          </group>
        ) : null}
      </group>
    </group>
  );
}
