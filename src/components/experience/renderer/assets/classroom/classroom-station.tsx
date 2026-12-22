"use client";

import {
  CLASSROOM_CHAIR_SIZE,
  CLASSROOM_DESK_SIZE,
  type ClassroomStationSpec,
} from "@/lib/experience/renderer/assets/classroom-layout";
import { getStudentBySlotId } from "@/lib/experience/renderer/assets/classroom-people";
import { CLASSROOM_PALETTE } from "@/lib/experience/renderer/room/classroom-profile";
import { ClassroomStudentFigure } from "./classroom-person";

export type ClassroomStationProps = {
  station: ClassroomStationSpec;
  ambientActive: boolean;
  reducedMotion: boolean;
};

function ClassroomChair() {
  return (
    <group name="classroom-chair">
      {/* 4 dark steel legs (Y: 0 -> 0.43) */}
      {[
        [-0.18, -0.18],
        [0.18, -0.18],
        [-0.18, 0.18],
        [0.18, 0.18],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.215, z]}>
          <boxGeometry args={[0.026, 0.43, 0.026]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.chairFrame} roughness={0.54} metalness={0.25} />
        </mesh>
      ))}
      {/* Neutral light-grey/taupe seat pan (Y: 0.43 -> 0.45) */}
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[CLASSROOM_CHAIR_SIZE.depthX, 0.036, CLASSROOM_CHAIR_SIZE.widthZ]} />
        <meshStandardMaterial color={CLASSROOM_PALETTE.chairSeat} roughness={0.7} />
      </mesh>
      {/* Back uprights at rear +X */}
      {[-0.16, 0.16].map((z) => (
        <mesh key={z} position={[0.19, 0.65, z]}>
          <boxGeometry args={[0.024, 0.44, 0.024]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.chairFrame} roughness={0.54} metalness={0.25} />
        </mesh>
      ))}
      {/* Light back panel visible between seated students (Photo A) */}
      <mesh position={[0.18, 0.77, 0]}>
        <boxGeometry args={[0.028, 0.24, 0.43]} />
        <meshStandardMaterial color={CLASSROOM_PALETTE.chairSeat} roughness={0.72} />
      </mesh>
    </group>
  );
}

/**
 * Photo-A accurate two-person college writing station:
 * - Cream-grey laminate tabletop with thin reddish-brown edge banding
 * - Dark steel side frames + stretcher + grounded feet
 * - Two separate chairs facing -X toward teaching wall
 * - Sparse open notebooks/pens & occasional tucked backpack
 */
export function ClassroomStation({
  station,
  ambientActive,
  reducedMotion,
}: ClassroomStationProps) {
  const { widthZ, depthX, topY, thickness } = CLASSROOM_DESK_SIZE;
  const studentA = getStudentBySlotId(`${station.stationId}-a`);
  const studentB = getStudentBySlotId(`${station.stationId}-b`);

  return (
    <group name={`college-station-${station.stationId}`}>
      {/* Two-person writing desk */}
      <group name={`desk-${station.stationId}`} position={[...station.deskCenter]}>
        {/* Pale laminate writing top (Y: 0.716 -> 0.75) */}
        <mesh position={[0, topY - thickness / 2, 0]}>
          <boxGeometry args={[depthX, thickness, widthZ]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.deskTop} roughness={0.62} />
        </mesh>
        {/* Reddish-brown perimeter edge banding (Photo A signature) */}
        <mesh position={[0, topY - thickness / 2, -widthZ / 2 - 0.004]}>
          <boxGeometry args={[depthX + 0.008, thickness + 0.002, 0.008]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.deskEdge} roughness={0.56} />
        </mesh>
        <mesh position={[0, topY - thickness / 2, widthZ / 2 + 0.004]}>
          <boxGeometry args={[depthX + 0.008, thickness + 0.002, 0.008]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.deskEdge} roughness={0.56} />
        </mesh>
        <mesh position={[-depthX / 2 - 0.004, topY - thickness / 2, 0]}>
          <boxGeometry args={[0.008, thickness + 0.002, widthZ]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.deskEdge} roughness={0.56} />
        </mesh>
        <mesh position={[depthX / 2 + 0.004, topY - thickness / 2, 0]}>
          <boxGeometry args={[0.008, thickness + 0.002, widthZ]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.deskEdge} roughness={0.56} />
        </mesh>

        {/* Dark steel leg frames */}
        {[-widthZ / 2 + 0.08, widthZ / 2 - 0.08].map((z) => (
          <group key={z}>
            <mesh position={[-depthX / 2 + 0.05, (topY - thickness) / 2, z]}>
              <boxGeometry args={[0.036, topY - thickness, 0.036]} />
              <meshStandardMaterial color={CLASSROOM_PALETTE.deskFrame} roughness={0.58} metalness={0.25} />
            </mesh>
            <mesh position={[depthX / 2 - 0.05, (topY - thickness) / 2, z]}>
              <boxGeometry args={[0.036, topY - thickness, 0.036]} />
              <meshStandardMaterial color={CLASSROOM_PALETTE.deskFrame} roughness={0.58} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.18, z]}>
              <boxGeometry args={[depthX - 0.1, 0.03, 0.03]} />
              <meshStandardMaterial color={CLASSROOM_PALETTE.deskFrame} roughness={0.58} metalness={0.25} />
            </mesh>
          </group>
        ))}
        {/* Modesty/tie stretcher toward front -X */}
        <mesh position={[-depthX / 2 + 0.05, 0.44, 0]}>
          <boxGeometry args={[0.025, 0.22, widthZ - 0.16]} />
          <meshStandardMaterial color={CLASSROOM_PALETTE.deskFrame} roughness={0.62} metalness={0.2} />
        </mesh>

        {/* Sparse open notebooks for writing/reading students */}
        {[
          { student: studentA, z: -CLASSROOM_CHAIR_SIZE.sideOffsetZ },
          { student: studentB, z: CLASSROOM_CHAIR_SIZE.sideOffsetZ },
        ].map(({ student, z }, idx) =>
          student && (student.activity === "W" || student.activity === "R") ? (
            <group key={idx} position={[0.04, topY + 0.008, z]}>
              <mesh>
                <boxGeometry args={[0.24, 0.014, 0.3]} />
                <meshStandardMaterial color={CLASSROOM_PALETTE.paper} roughness={0.9} />
              </mesh>
              {student.activity === "W" ? (
                <mesh position={[0.02, 0.012, 0.1]} rotation={[0, 0.45, Math.PI / 2]}>
                  <cylinderGeometry args={[0.005, 0.005, 0.14, 6]} />
                  <meshStandardMaterial color="#344B63" roughness={0.55} />
                </mesh>
              ) : null}
            </group>
          ) : null,
        )}

        {/* Occasional compact muted backpack tucked cleanly under desk */}
        {station.hasBag && station.bagColor ? (
          <mesh position={[-0.04, 0.19, 0.12]} scale={[0.85, 1.0, 0.9]}>
            <boxGeometry args={[0.24, 0.38, 0.28]} />
            <meshStandardMaterial color={station.bagColor} roughness={0.85} />
          </mesh>
        ) : null}
      </group>

      {/* Two separate grounded chairs with seated anonymous students */}
      {station.chairPositions.map((pos, idx) => {
        const student = idx === 0 ? studentA : studentB;
        return (
          <group
            key={idx}
            name={`college-slot-${station.stationId}-${idx === 0 ? "a" : "b"}`}
            position={[...pos]}
          >
            <ClassroomChair />
            {student ? (
              <ClassroomStudentFigure
                spec={student}
                ambientActive={ambientActive}
                reducedMotion={reducedMotion}
              />
            ) : null}
          </group>
        );
      })}
    </group>
  );
}
