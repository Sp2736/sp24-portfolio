"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { LightingPreset } from "@/domain";
import {
  BEDROOM_PALETTE,
  BEDROOM_PROFILE_SPEC,
  BEDROOM_TEXTURES,
} from "@/lib/experience/renderer/room/bedroom-profile";
import {
  buildBedroomPhysicalLayout,
  type BedroomBoxSegment,
} from "@/lib/experience/renderer/room/bedroom-layout";
import {
  texturedMaterialProps,
  useLocalTexture,
} from "../../assets/use-local-texture";

export type BedroomQaView = "primary" | "photo-a" | "photo-b" | "full";

export type BedroomShellProps = {
  qaView?: BedroomQaView;
  lighting?: LightingPreset;
};

const BEDROOM_LAYOUT = buildBedroomPhysicalLayout(BEDROOM_PROFILE_SPEC);

function WallSegment({
  box,
  color,
  roughness = 0.9,
}: {
  box: BedroomBoxSegment;
  color: string;
  roughness?: number;
}) {
  return (
    <mesh name={box.id} position={[...box.center]} receiveShadow>
      <boxGeometry args={[...box.size]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={0} />
    </mesh>
  );
}

/**
 * Instanced 36 vertical slim steel grille bars for W2 window (1 draw call!).
 */
function W2WindowGrille({
  x,
  minY,
  maxY,
  minZ,
  maxZ,
}: {
  x: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}) {
  const count = 36;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const height = maxY - minY;
  const centerY = (minY + maxY) / 2;

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const z = minZ + t * (maxZ - minZ);
      dummy.position.set(x, centerY, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, [centerY, maxZ, minZ, x]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} name="w2-window-grille">
      <boxGeometry args={[0.012, height, 0.012]} />
      <meshStandardMaterial color={BEDROOM_PALETTE.windowGrille} roughness={0.75} metalness={0.18} />
    </instancedMesh>
  );
}

/**
 * Procedural pleated grey curtain panel with dark grommet rings at top.
 */
function PleatedCurtainPanel({
  width,
  height,
  folds,
  position,
  rotationY = 0,
}: {
  width: number;
  height: number;
  folds: number;
  position: readonly [number, number, number];
  rotationY?: number;
}) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, Math.max(12, folds * 6), 4);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = (x + width / 2) / width;
      const wave = Math.sin(u * Math.PI * 2 * folds);
      // Slight gentle flare toward bottom hem
      const dropT = 0.5 - y / height;
      const amp = 0.028 + dropT * 0.014;
      pos.setZ(i, wave * amp);
    }
    geo.computeVertexNormals();
    return geo;
  }, [folds, height, width]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const ringCount = Math.max(2, folds);

  return (
    <group position={[...position]} rotation={[0, rotationY, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={BEDROOM_PALETTE.curtainGrey}
          roughness={0.93}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Top grommet rings matching Photos A & B */}
      {Array.from({ length: ringCount }).map((_, idx) => {
        const rx = -width / 2 + ((idx + 0.5) / ringCount) * width;
        return (
          <mesh key={idx} position={[rx, height / 2 - 0.03, 0.01]}>
            <torusGeometry args={[0.022, 0.005, 6, 12]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.windowGrille} roughness={0.5} metalness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Off-white contoured split indoor AC unit with dark vent slit, louver lip,
 * tiny unbranded indicator dot, and curved conduit pipe to corner pier.
 */
function SplitAcUnit({ x, y, z }: { x: number; y: number; z: number }) {
  const pipeGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.02, -0.51),
      new THREE.Vector3(0.04, 0.06, -0.68),
      new THREE.Vector3(0.06, 0.24, -0.84),
      new THREE.Vector3(0.05, 0.28, -0.96),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.014, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      pipeGeometry.dispose();
    };
  }, [pipeGeometry]);

  return (
    <group name="w2-split-ac" position={[x, y, z]}>
      {/* Main off-white molded plastic body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.2, 0.26, 1.02]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.splitAcShell} roughness={0.42} />
      </mesh>
      {/* Gently sloped curved front upper panel */}
      <mesh position={[0.095, 0.03, 0]} rotation={[0, 0, -0.14]}>
        <boxGeometry args={[0.03, 0.19, 1.0]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.splitAcShell} roughness={0.4} />
      </mesh>
      {/* Lower vent outlet slit */}
      <mesh position={[0.075, -0.115, 0]}>
        <boxGeometry args={[0.08, 0.03, 0.92]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.splitAcVent} roughness={0.78} />
      </mesh>
      {/* Lower lip accent */}
      <mesh position={[0.09, -0.132, 0]}>
        <boxGeometry args={[0.04, 0.014, 0.96]} />
        <meshStandardMaterial color="#CFCFC4" roughness={0.48} />
      </mesh>
      {/* Tiny unbranded dark indicator dot (front-left) */}
      <mesh position={[0.112, -0.05, 0.36]}>
        <boxGeometry args={[0.008, 0.012, 0.04]} />
        <meshStandardMaterial color="#2D2D2B" roughness={0.5} />
      </mesh>
      {/* Curved insulated conduit line heading toward W1/W2 corner pier */}
      <mesh geometry={pipeGeometry}>
        <meshStandardMaterial color="#3A3A36" roughness={0.78} />
      </mesh>
    </group>
  );
}

/**
 * Custom contoured black nylon soft guitar case (NO brand logo text!).
 * Hung diagonally (~28 deg) upward toward W3 doorway opening.
 */
function GuitarSoftCase({
  x,
  y,
  z,
}: {
  x: number;
  y: number;
  z: number;
}) {
  const caseGeometry = useMemo(() => {
    const s = new THREE.Shape();
    // Side silhouette lying horizontally along X, then rotated to diagonal on wall
    s.moveTo(-0.52, -0.12);
    s.quadraticCurveTo(-0.56, 0, -0.52, 0.12);
    s.quadraticCurveTo(-0.32, 0.19, -0.18, 0.14);
    s.quadraticCurveTo(-0.08, 0.1, -0.02, 0.06);
    s.lineTo(0.42, 0.055);
    s.quadraticCurveTo(0.54, 0.075, 0.56, 0);
    s.quadraticCurveTo(0.54, -0.075, 0.42, -0.055);
    s.lineTo(-0.02, -0.06);
    s.quadraticCurveTo(-0.08, -0.1, -0.18, -0.14);
    s.quadraticCurveTo(-0.32, -0.19, -0.52, -0.12);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 10,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      caseGeometry.dispose();
    };
  }, [caseGeometry]);

  return (
    <group
      name="w3-guitar-soft-case"
      position={[x, y, z]}
      // Faces -X into room, tilted ~28 deg upward toward +Z doorway
      rotation={[0.48, -Math.PI / 2, 0]}
    >
      <mesh geometry={caseGeometry}>
        <meshStandardMaterial color={BEDROOM_PALETTE.blackNylon} roughness={0.84} />
      </mesh>
      {/* Subtle matte nylon front pocket & carrying loop */}
      <mesh position={[-0.26, 0, 0.05]}>
        <boxGeometry args={[0.24, 0.16, 0.016]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.nylonTrim} roughness={0.88} />
      </mesh>
      <mesh position={[0.04, 0.09, 0.01]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.04, 0.008, 6, 12, Math.PI]} />
        <meshStandardMaterial color={BEDROOM_PALETTE.nylonTrim} roughness={0.88} />
      </mesh>
    </group>
  );
}

/**
 * Full Reference Room B01 architectural profile shell.
 * Primary public cutaway shows W1 + W2 + ivory floor (hiding W3 & ceiling so
 * nothing floats or occludes the fixed +X/+Z camera). QA views expose W3 / ceiling.
 */
export function BedroomShell({ qaView = "primary", lighting = "morning" }: BedroomShellProps) {
  const isNight = lighting === "night";
  const tileTex = useLocalTexture(BEDROOM_TEXTURES.ivoryTile, {
    repeatX: BEDROOM_PROFILE_SPEC.interiorWidth / BEDROOM_PROFILE_SPEC.tileSize,
    repeatY: BEDROOM_PROFILE_SPEC.interiorDepth / BEDROOM_PROFILE_SPEC.tileSize,
  });
  const clockTex = useLocalTexture(BEDROOM_TEXTURES.clockFace);
  const tileMat = texturedMaterialProps(tileTex, BEDROOM_PALETTE.floorIvory);
  const clockMat = texturedMaterialProps(clockTex, BEDROOM_PALETTE.clockFace);

  const cordToChestGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.705, 1.15, 0.61),
      new THREE.Vector3(1.69, 0.86, 0.62),
      new THREE.Vector3(1.66, 0.62, 0.6),
      new THREE.Vector3(1.6, 0.555, 0.56),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.005, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      cordToChestGeo.dispose();
    };
  }, [cordToChestGeo]);

  const showW2 = qaView !== "photo-b";
  const showW3 = qaView === "photo-b" || qaView === "full";
  const showCeiling = qaView === "full";

  const w1Win = BEDROOM_PROFILE_SPEC.openings.find((o) => o.id === "w1-rear-window")!;
  const w2Win = BEDROOM_PROFILE_SPEC.openings.find((o) => o.id === "w2-ac-window")!;
  const w3Open = BEDROOM_PROFILE_SPEC.openings.find((o) => o.id === "w3-door-opening")!;
  const hw = BEDROOM_PROFILE_SPEC.interiorWidth / 2;
  const hd = BEDROOM_PROFILE_SPEC.interiorDepth / 2;

  return (
    <group name="bedroom-b01-shell">
      {/* Scoped realistic bedroom fill: bright morning sunlight vs warm cozy night lamp */}
      <hemisphereLight
        args={[
          isNight ? "#E6ECF5" : "#FFFBF2",
          isNight ? "#8E8A82" : "#D4CEC0",
          isNight ? 0.65 : 0.82,
        ]}
      />
      <pointLight
        position={[0.2, 2.45, 0.35]}
        intensity={isNight ? 9.5 : 10.5}
        distance={14}
        decay={1.4}
        color={isNight ? "#FFDFA8" : "#FFF6E8"}
      />

      {/* Ivory tiled floor flush at Y = 0 */}
      {BEDROOM_LAYOUT.floorBoxes.map((b) => (
        <mesh key={b.id} name={b.id} position={[...b.center]} receiveShadow>
          <boxGeometry args={[...b.size]} />
          <meshStandardMaterial
            key={tileTex ? "tile-tex" : "tile-solid"}
            {...tileMat}
            roughness={0.46}
            metalness={0}
          />
        </mesh>
      ))}

      {/* Subtle leaning dark wood panel beside wardrobe right edge (Photo B detail) */}
      <mesh position={[1.56, 0.3, -1.73]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.04, 0.6, 0.34]} />
        <meshStandardMaterial color="#593B2C" roughness={0.68} />
      </mesh>

      {/* W1 — Rear headboard wall, window, rail, pleated grey curtains */}
      <group name="bedroom-wall-w1">
        {BEDROOM_LAYOUT.w1WallBoxes.map((b) => (
          <WallSegment key={b.id} box={b} color={BEDROOM_PALETTE.wallPlaster} />
        ))}
        {BEDROOM_LAYOUT.skirtingBoxes
          .filter((s) => s.id === "skirt-w1")
          .map((s) => (
            <WallSegment key={s.id} box={s} color={BEDROOM_PALETTE.skirting} roughness={0.75} />
          ))}
        {BEDROOM_LAYOUT.pierBoxes
          .filter((p) => p.id === "pier-w1-w3")
          .map((p) => (
            <WallSegment key={p.id} box={p} color={BEDROOM_PALETTE.pier} />
          ))}

        {/* W1 window dark backing + subtle perimeter frame */}
        <mesh position={[(w1Win.spanMin + w1Win.spanMax) / 2, (w1Win.minY + w1Win.maxY) / 2, -hd - 0.06]}>
          <boxGeometry args={[w1Win.spanMax - w1Win.spanMin, w1Win.maxY - w1Win.minY, 0.02]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.windowBehindDark} roughness={0.94} />
        </mesh>
        <mesh position={[(w1Win.spanMin + w1Win.spanMax) / 2, w1Win.maxY, -hd - 0.02]}>
          <boxGeometry args={[w1Win.spanMax - w1Win.spanMin + 0.04, 0.035, 0.06]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.windowFrameWood} roughness={0.58} />
        </mesh>

        {/* W1 chrome rail + finials */}
        <mesh position={[-0.01, 2.2, -hd + 0.105]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 1.64, 12]} />
          <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.28} metalness={0.9} />
        </mesh>
        {[-0.84, 0.82].map((fx) => (
          <mesh key={fx} position={[fx, 2.2, -hd + 0.105]}>
            <sphereGeometry args={[0.026, 10, 8]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.3} metalness={0.9} />
          </mesh>
        ))}

        {/* W1 grey pleated curtains (broad left drape + gathered right panel behind wardrobe!) */}
        <PleatedCurtainPanel width={0.86} height={1.62} folds={4} position={[-0.36, 1.38, -hd + 0.105]} />
        <PleatedCurtainPanel width={0.34} height={1.52} folds={2} position={[0.42, 1.43, -hd + 0.105]} />
      </group>

      {/* W2 — AC / window wall, grille, brown frame, curtains, split AC, pier */}
      {showW2 ? (
        <group name="bedroom-wall-w2">
          {BEDROOM_LAYOUT.w2WallBoxes.map((b) => (
            <WallSegment key={b.id} box={b} color={BEDROOM_PALETTE.wallPlaster} />
          ))}
          {BEDROOM_LAYOUT.skirtingBoxes
            .filter((s) => s.id === "skirt-w2")
            .map((s) => (
              <WallSegment key={s.id} box={s} color={BEDROOM_PALETTE.skirting} roughness={0.75} />
            ))}
          {BEDROOM_LAYOUT.pierBoxes
            .filter((p) => p.id === "pier-w1-w2")
            .map((p) => (
              <WallSegment key={p.id} box={p} color={BEDROOM_PALETTE.pier} />
            ))}

          {/* W2 window dark backing */}
          <mesh position={[-hw - 0.06, (w2Win.minY + w2Win.maxY) / 2, (w2Win.spanMin + w2Win.spanMax) / 2]}>
            <boxGeometry args={[0.02, w2Win.maxY - w2Win.minY, w2Win.spanMax - w2Win.spanMin]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.windowBehindDark} roughness={0.94} />
          </mesh>

          {/* 36 slim vertical grille bars (1 instanced draw call) */}
          <W2WindowGrille
            x={-hw - 0.025}
            minY={w2Win.minY + 0.02}
            maxY={w2Win.maxY - 0.02}
            minZ={w2Win.spanMin + 0.02}
            maxZ={w2Win.spanMax - 0.02}
          />

          {/* Warm brown wood perimeter frame & sill */}
          <mesh position={[-hw - 0.01, w2Win.minY, (w2Win.spanMin + w2Win.spanMax) / 2]}>
            <boxGeometry args={[0.1, 0.032, w2Win.spanMax - w2Win.spanMin + 0.06]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.windowFrameWood} roughness={0.58} />
          </mesh>
          <mesh position={[-hw - 0.01, w2Win.maxY, (w2Win.spanMin + w2Win.spanMax) / 2]}>
            <boxGeometry args={[0.08, 0.032, w2Win.spanMax - w2Win.spanMin + 0.06]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.windowFrameWood} roughness={0.58} />
          </mesh>
          <mesh position={[-hw - 0.01, (w2Win.minY + w2Win.maxY) / 2, w2Win.spanMin]}>
            <boxGeometry args={[0.08, w2Win.maxY - w2Win.minY + 0.04, 0.032]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.windowFrameWood} roughness={0.58} />
          </mesh>
          <mesh position={[-hw - 0.01, (w2Win.minY + w2Win.maxY) / 2, w2Win.spanMax]}>
            <boxGeometry args={[0.08, w2Win.maxY - w2Win.minY + 0.04, 0.032]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.windowFrameWood} roughness={0.58} />
          </mesh>

          {/* W2 chrome rail + finials */}
          <mesh position={[-hw + 0.105, 2.18, -0.725]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 1.59, 12]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.28} metalness={0.9} />
          </mesh>
          {[-1.53, 0.08].map((fz) => (
            <mesh key={fz} position={[-hw + 0.105, 2.18, fz]}>
              <sphereGeometry args={[0.025, 10, 8]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.3} metalness={0.9} />
            </mesh>
          ))}

          {/* W2 grey pleated curtains pulled aside */}
          <PleatedCurtainPanel
            width={0.26}
            height={1.68}
            folds={2}
            position={[-hw + 0.105, 1.34, -1.36]}
            rotationY={Math.PI / 2}
          />
          <PleatedCurtainPanel
            width={0.26}
            height={1.68}
            folds={2}
            position={[-hw + 0.105, 1.34, -0.09]}
            rotationY={Math.PI / 2}
          />

          {/* White split indoor AC above W2 window */}
          <SplitAcUnit x={-hw + 0.105} y={2.41} z={-0.72} />
        </group>
      ) : null}

      {/* W3 — Clock / framed neutral art / guitar case / switchboard / opening (cutaway group!) */}
      {showW3 ? (
        <group name="bedroom-wall-w3">
          {BEDROOM_LAYOUT.w3WallBoxes.map((b) => (
            <WallSegment key={b.id} box={b} color={BEDROOM_PALETTE.wallPlaster} />
          ))}
          {BEDROOM_LAYOUT.skirtingBoxes
            .filter((s) => s.id === "skirt-w3")
            .map((s) => (
              <WallSegment key={s.id} box={s} color={BEDROOM_PALETTE.skirting} roughness={0.75} />
            ))}

          {/* Neutral dark threshold proxy beyond doorway */}
          <mesh position={[hw + 0.14, w3Open.maxY / 2, (w3Open.spanMin + w3Open.spanMax) / 2]}>
            <boxGeometry args={[0.02, w3Open.maxY, w3Open.spanMax - w3Open.spanMin]} />
            <meshStandardMaterial color="#252423" roughness={0.92} />
          </mesh>

          {/* Round analogue clock (original generated dial texture!) */}
          <group name="w3-clock" position={[hw - 0.025, 2.36, -0.43]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.045, 24]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.clockRim} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.024]}>
              <circleGeometry args={[0.155, 24]} />
              <meshStandardMaterial
                key={clockTex ? "clock-tex" : "clock-solid"}
                {...clockMat}
                roughness={0.78}
              />
            </mesh>
          </group>

          {/* Privacy-safe framed landscape art (NO identifiable people copied!) */}
          <group name="w3-framed-art" position={[hw - 0.012, 1.85, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.42, 0.33, 0.022]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.artFrame} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.012]}>
              <planeGeometry args={[0.37, 0.28]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.artNeutralMat} roughness={0.9} />
            </mesh>
            <mesh position={[-0.04, -0.02, 0.013]}>
              <planeGeometry args={[0.2, 0.16]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.artNeutralAccent} roughness={0.92} />
            </mesh>
          </group>

          {/* Diagonal black soft guitar case (NO brand logo!) */}
          <GuitarSoftCase x={hw - 0.045} y={1.38} z={-0.02} />

          {/* Switchboard + thin white charging cord to chest */}
          <group name="w3-switchboard" position={[hw - 0.01, 1.24, 0.61]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.25, 0.19, 0.018]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.electricalPlate} roughness={0.58} />
            </mesh>
            {[-0.06, -0.02, 0.02, 0.06].map((sx) =>
              [-0.035, 0.035].map((sy) => (
                <mesh key={`${sx}-${sy}`} position={[sx, sy, 0.012]}>
                  <boxGeometry args={[0.026, 0.042, 0.01]} />
                  <meshStandardMaterial color="#DCDCD2" roughness={0.62} />
                </mesh>
              )),
            )}
          </group>
          <mesh geometry={cordToChestGeo}>
            <meshStandardMaterial color="#DFDDD5" roughness={0.68} />
          </mesh>

          {/* W3 doorway chrome rail + gathered floor-length curtain */}
          <mesh position={[hw - 0.075, 2.25, 1.28]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 1.1, 12]} />
            <meshStandardMaterial color={BEDROOM_PALETTE.silverHardware} roughness={0.28} metalness={0.9} />
          </mesh>
          <PleatedCurtainPanel
            width={0.34}
            height={2.16}
            folds={3}
            position={[hw - 0.075, 1.14, 0.94]}
            rotationY={-Math.PI / 2}
          />
        </group>
      ) : null}

      {/* Ceiling / beam / fan / LED group (QA full view only — zero floating fan in cutaway!) */}
      {showCeiling ? (
        <group name="bedroom-ceiling">
          {BEDROOM_LAYOUT.ceilingBoxes.map((b) => (
            <WallSegment key={b.id} box={b} color={BEDROOM_PALETTE.ceiling} />
          ))}
          <group name="bedroom-ceiling-fan" position={[-0.1, 2.5, -0.25]}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.2, 8]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.ceilingFan} roughness={0.5} metalness={0.2} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.11, 0.1, 0.07, 16]} />
              <meshStandardMaterial color={BEDROOM_PALETTE.ceilingFan} roughness={0.47} metalness={0.2} />
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]} position={[0, -0.01, 0]}>
                <boxGeometry args={[0.56, 0.014, 0.13]} />
                <meshStandardMaterial color={BEDROOM_PALETTE.ceilingFan} roughness={0.5} metalness={0.18} />
              </mesh>
            ))}
          </group>
          <mesh position={[0.45, BEDROOM_PROFILE_SPEC.wallHeight - 0.008, -0.75]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.07, 16]} />
            <meshStandardMaterial
              color="#FFFDF8"
              emissive="#FFF8E8"
              emissiveIntensity={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
