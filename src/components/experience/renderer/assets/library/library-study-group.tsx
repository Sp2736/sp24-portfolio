"use client";

import {
  LIBRARY_ROUND_TABLE,
  LIBRARY_STUDY_SEATS,
  type LibraryStudySeat,
} from "@/lib/experience/renderer/assets/library-layout";
import {
  LIBRARY_SEATED_STUDENTS,
  type LibraryLaptopScreenVariant,
  type LibrarySeatedStudent,
} from "@/lib/experience/renderer/assets/library-people";
import { LIBRARY_PALETTE } from "@/lib/experience/renderer/room/library-profile";

function StudyLaptop({
  seat,
  student,
}: {
  seat: LibraryStudySeat;
  student: LibrarySeatedStudent;
}) {
  const isLight = student.screenVariant === "docs-light";
  const accentMap: Record<LibraryLaptopScreenVariant, string> = {
    "notes-dark": "#7B9DB2",
    "docs-light": "#7F8E88",
    "code-dark": "#7AA896",
    "chart-dark": "#6CA8BC",
  };

  return (
    <group
      name={`library-laptop-${seat.seatId}`}
      position={[...seat.laptopPosition]}
      rotation={[0, seat.yawRad, 0]}
    >
      {/* Base resting flush on tabletop Y = 0.75 */}
      <mesh position={[0, 0.009, 0]}>
        <boxGeometry args={[0.34, 0.018, 0.23]} />
        <meshStandardMaterial
          color={student.laptopColor}
          roughness={0.44}
          metalness={0.45}
        />
      </mesh>
      <mesh position={[0, 0.019, 0.01]}>
        <boxGeometry args={[0.29, 0.003, 0.12]} />
        <meshStandardMaterial color={LIBRARY_PALETTE.laptopDark} roughness={0.65} />
      </mesh>
      {/* Hinged lid (-Z side toward table center), open ~106 deg facing student (+Z) */}
      <group position={[0, 0.016, -0.112]} rotation={[-0.26, 0, 0]}>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[0.34, 0.22, 0.011]} />
          <meshStandardMaterial
            color={student.laptopColor}
            roughness={0.44}
            metalness={0.45}
          />
        </mesh>
        {/* Active generic screen facing own seat owner (+Z) */}
        <mesh position={[0, 0.11, 0.007]}>
          <planeGeometry args={[0.305, 0.19]} />
          <meshStandardMaterial
            color={isLight ? LIBRARY_PALETTE.screenLight : LIBRARY_PALETTE.screenDark}
            emissive={isLight ? "#C5D2CE" : "#223442"}
            emissiveIntensity={0.34}
            roughness={0.78}
          />
        </mesh>
        {/* Simple abstract horizontal marks */}
        {[-0.04, 0.0, 0.04].map((y, idx) => (
          <mesh key={y} position={[-0.02, 0.11 + y, 0.009]}>
            <planeGeometry args={[idx === 1 ? 0.18 : 0.13, 0.012]} />
            <meshBasicMaterial color={accentMap[student.screenVariant]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SeatedStudentWithHeadphones({
  seat,
  student,
}: {
  seat: LibraryStudySeat;
  student: LibrarySeatedStudent;
}) {
  const headTurnY =
    student.role === "discussing" ? 0.22 : student.role === "listening" ? -0.18 : 0;

  return (
    <group
      name={`library-seat-${seat.seatId}`}
      position={[...seat.chairPosition]}
      rotation={[0, seat.yawRad, 0]}
    >
      {/* Simple neutral beige study chair inspired by L1 photo (4 grounded dark legs) */}
      {[
        [-0.19, -0.18],
        [0.19, -0.18],
        [-0.19, 0.18],
        [0.19, 0.18],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.225, z]}>
          <boxGeometry args={[0.026, 0.45, 0.026]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.chairLegs}
            roughness={0.53}
            metalness={0.23}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[0.46, 0.036, 0.44]} />
        <meshStandardMaterial color={LIBRARY_PALETTE.chairShell} roughness={0.71} />
      </mesh>
      <mesh position={[0, 0.72, 0.2]} rotation={[-0.1, 0, 0]}>
        <boxGeometry args={[0.44, 0.34, 0.032]} />
        <meshStandardMaterial color={LIBRARY_PALETTE.chairShell} roughness={0.72} />
      </mesh>

      {/* Anonymous seated student facing inward (-Z) toward laptop */}
      <group name={student.actorId} position={[0, 0.478, 0]}>
        {/* Pelvis / thighs */}
        <mesh position={[0, 0.055, -0.08]}>
          <boxGeometry args={[0.29, 0.11, 0.3]} />
          <meshStandardMaterial color={student.trouserColor} roughness={0.86} />
        </mesh>
        {/* Shins & grounded shoes (Y = 0) */}
        {[-0.085, 0.085].map((x) => (
          <group key={x} position={[x, -0.195, -0.21]}>
            <mesh>
              <cylinderGeometry args={[0.048, 0.042, 0.44, 8]} />
              <meshStandardMaterial color={student.trouserColor} roughness={0.86} />
            </mesh>
            <mesh position={[0, -0.252, -0.05]}>
              <boxGeometry args={[0.088, 0.06, 0.17]} />
              <meshStandardMaterial color="#1F2224" roughness={0.84} />
            </mesh>
          </group>
        ))}

        {/* Torso */}
        <group position={[0, 0.11, 0.02]} rotation={[-0.1, 0, 0]}>
          <mesh position={[0, 0.23, 0]}>
            <boxGeometry args={[0.31, 0.44, 0.18]} />
            <meshStandardMaterial color={student.shirtColor} roughness={0.88} />
          </mesh>
          {/* Arms reaching cleanly toward own laptop keyboard */}
          {[-0.14, 0.14].map((x, idx) => (
            <mesh
              key={x}
              position={[x, 0.21, -0.16]}
              rotation={[
                student.role === "discussing" && idx === 1 ? 0.85 : 1.18,
                0,
                0,
              ]}
            >
              <cylinderGeometry args={[0.035, 0.03, 0.29, 8]} />
              <meshStandardMaterial color={student.shirtColor} roughness={0.88} />
            </mesh>
          ))}

          {/* Head + MANDATORY fitted over-ear headphones */}
          <group position={[0, 0.56, 0]} rotation={[0.14, headTurnY, 0]}>
            <mesh>
              <sphereGeometry args={[0.105, 12, 10]} />
              <meshStandardMaterial color={student.skinColor} roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.045, 0.015]}>
              <sphereGeometry
                args={[0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]}
              />
              <meshStandardMaterial color={student.hairColor} roughness={0.9} />
            </mesh>

            {/* Over-ear headphones (tracks head pose automatically!) */}
            <group name={`library-headphones-${seat.seatId}`}>
              <mesh position={[0, 0.01, 0]}>
                <torusGeometry args={[0.112, 0.014, 8, 18, Math.PI]} />
                <meshStandardMaterial
                  color={student.headphoneColor}
                  roughness={0.68}
                  metalness={0.12}
                />
              </mesh>
              {[-0.112, 0.112].map((hx) => (
                <mesh
                  key={hx}
                  position={[hx, 0.0, 0.0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.04, 0.04, 0.03, 12]} />
                  <meshStandardMaterial
                    color={student.headphoneColor}
                    roughness={0.66}
                    metalness={0.1}
                  />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * Owner-requested circular 4-seat group-study zone:
 * - ONE genuinely round warm-wood table (r = 0.82 m, central dark pedestal)
 * - 4 neutral beige chairs, 4 seated anonymous students
 * - 4 open powered-on laptops facing own seat owner
 * - 4 worn over-ear headphones
 */
export function LibraryStudyGroup() {
  const { centerX, centerZ, topY, radius, thickness, pedestalBaseRadius } =
    LIBRARY_ROUND_TABLE;

  return (
    <group name="library-study-group">
      {/* Round warm-wood laminate tabletop & dark central pedestal */}
      <group
        name="library-round-table"
        position={[centerX, 0, centerZ]}
      >
        <mesh position={[0, 0.025, 0]} receiveShadow>
          <cylinderGeometry args={[pedestalBaseRadius, pedestalBaseRadius, 0.05, 20]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.tableFrame}
            roughness={0.52}
            metalness={0.23}
          />
        </mesh>
        <mesh position={[0, (topY - thickness) / 2, 0]}>
          <cylinderGeometry args={[0.07, 0.08, topY - thickness, 14]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.tableFrame}
            roughness={0.52}
            metalness={0.23}
          />
        </mesh>
        <mesh position={[0, topY - thickness / 2, 0]} receiveShadow>
          <cylinderGeometry args={[radius, radius, thickness, 32]} />
          <meshStandardMaterial
            color={LIBRARY_PALETTE.tableTop}
            roughness={0.57}
          />
        </mesh>
        {/* Subtle shared open notebook at table center */}
        <mesh position={[0.04, topY + 0.008, -0.02]} rotation={[0, 0.35, 0]}>
          <boxGeometry args={[0.26, 0.014, 0.19]} />
          <meshStandardMaterial color={LIBRARY_PALETTE.page} roughness={0.9} />
        </mesh>
      </group>

      {LIBRARY_STUDY_SEATS.map((seat, idx) => {
        const student = LIBRARY_SEATED_STUDENTS[idx];
        return (
          <group key={seat.seatId}>
            <StudyLaptop seat={seat} student={student} />
            <SeatedStudentWithHeadphones seat={seat} student={student} />
          </group>
        );
      })}
    </group>
  );
}
