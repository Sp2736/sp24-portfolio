"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { sampleWorkspaceFanAngleRad } from "@/lib/experience/renderer/assets/workspace-ambient";
import {
  WORKSPACE_BASKET_POSITION,
  WORKSPACE_DEVICES,
  WORKSPACE_FAN_POSITION,
} from "@/lib/experience/renderer/assets/workspace-layout";
import {
  buildWorkspacePhysicalLayout,
  WORKSPACE_PALETTE,
  WORKSPACE_PROFILE_SPEC,
  type WorkspaceBoxSegment,
} from "@/lib/experience/renderer/room/workspace-profile";
import {
  WorkspaceDeskAssembly,
  WorkspaceOfficeChair,
} from "../../assets/workspace";
import { WorkspaceStair } from "./workspace-stair";
import { WorkspaceSwing } from "./workspace-swing";

export type WorkspaceShellProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

const WS_LAYOUT = buildWorkspacePhysicalLayout(WORKSPACE_PROFILE_SPEC);

function WsSegment({
  box,
  color,
  roughness = 0.88,
}: {
  box: WorkspaceBoxSegment;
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

function WorkspaceFan({
  ambientActive,
  reducedMotion,
}: {
  ambientActive: boolean;
  reducedMotion: boolean;
}) {
  const rotorRef = useRef<THREE.Group | null>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!rotorRef.current) return;
    if (ambientActive && !reducedMotion) {
      elapsedRef.current += Math.min(Math.max(delta, 0), 0.1);
    }
    rotorRef.current.rotation.y = sampleWorkspaceFanAngleRad(
      elapsedRef.current,
      reducedMotion,
    );
  });

  return (
    <group position={[...WORKSPACE_FAN_POSITION]}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.16, 8]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.fanBrown}
          roughness={0.62}
          metalness={0.18}
        />
      </mesh>
      <group ref={rotorRef}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.095, 0.065, 12]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.fanBrown}
            roughness={0.6}
            metalness={0.18}
          />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[0.96, 0.015, 0.11]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.fanBrown}
              roughness={0.62}
              metalness={0.15}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Reference Environment C04: Owner's actual personal home workspace (post-cleanup).
 * Wrapped in ONE uniform isotropic root scale (0.97) mapping local
 * 4.90 x 3.80 x 2.75 m cleanly inside shared 5.20 x 4.00 x 2.75 m plinth.
 */
export function WorkspaceShell({
  ambientActive,
  reducedMotion,
}: WorkspaceShellProps) {
  const s = WORKSPACE_PROFILE_SPEC.uniformScale;
  const hd = WORKSPACE_PROFILE_SPEC.localDepthZ / 2;
  const wt = WORKSPACE_PROFILE_SPEC.wallThickness;
  const winCx = WORKSPACE_PROFILE_SPEC.windowCenterX;
  const winW = WORKSPACE_PROFILE_SPEC.windowWidthX;
  const winH =
    WORKSPACE_PROFILE_SPEC.windowHeadY - WORKSPACE_PROFILE_SPEC.windowSillY;
  const winCy =
    (WORKSPACE_PROFILE_SPEC.windowHeadY + WORKSPACE_PROFILE_SPEC.windowSillY) / 2;

  return (
    <group name="workspace-c04-normalized" scale={[s, s, s]}>
      {/* Scoped warm late-night home room light + subtle dual-screen cool fill */}
      <hemisphereLight args={["#F0F4FA", "#A8A092", 0.78]} />
      <pointLight
        position={[0.15, 2.45, 0.0]}
        intensity={12}
        distance={16}
        decay={1.4}
        color="#FFF0D6"
      />
      <pointLight
        position={[-1.4, 1.18, -0.1]}
        intensity={2.2}
        distance={3.2}
        decay={1.8}
        color="#CBE4F6"
      />

      {/* Smooth cream/beige tiled floor flush at Y = 0 */}
      {WS_LAYOUT.floorBoxes.map((b) => (
        <WsSegment
          key={b.id}
          box={b}
          color={WORKSPACE_PALETTE.floorTile}
          roughness={0.56}
        />
      ))}

      {/* Desk wall (-X) with plain light closed door, wall router & tidy trunk */}
      <group name="workspace-desk-wall">
        {WS_LAYOUT.deskWallBoxes.map((b) => (
          <WsSegment key={b.id} box={b} color={WORKSPACE_PALETTE.wall} />
        ))}

        {/* Plain light closed inner door/panel at far end (-Z) */}
        <mesh position={[-2.295, 1.04, -1.42]}>
          <boxGeometry args={[0.03, 2.08, 0.58]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.doorLight}
            roughness={0.77}
          />
        </mesh>

        {/* Generic dark rounded-square wall router with soft green LED */}
        <group
          name="workspace-wall-router"
          position={[...WORKSPACE_DEVICES.routerPos]}
        >
          <mesh>
            <boxGeometry args={[0.052, 0.19, 0.19]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.wallDevice}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[0.028, -0.055, 0]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.led}
              emissive={WORKSPACE_PALETTE.led}
              emissiveIntensity={0.85}
            />
          </mesh>
          {/* Tidy short vertical trunking descending straight to desk rear */}
          <mesh position={[-0.012, -0.46, 0]}>
            <boxGeometry args={[0.018, 0.78, 0.028]} />
            <meshStandardMaterial color="#CFCBC3" roughness={0.78} />
          </mesh>
        </group>

        {/* Generic modest wall outlet plate */}
        <mesh position={[-2.302, 1.24, 0.52]}>
          <boxGeometry args={[0.016, 0.13, 0.16]} />
          <meshStandardMaterial color="#DFDDD7" roughness={0.6} />
        </mesh>
      </group>

      {/* Far window wall (-Z) with dark frame, night exterior & navy/cream curtains */}
      <group name="workspace-window-wall">
        {WS_LAYOUT.windowWallBoxes.map((b) => (
          <WsSegment key={b.id} box={b} color={WORKSPACE_PALETTE.wall} />
        ))}

        {/* Muted night sky backing behind window */}
        <mesh position={[winCx, winCy, -hd - 0.04]}>
          <planeGeometry args={[winW + 0.1, winH + 0.1]} />
          <meshBasicMaterial color={WORKSPACE_PALETTE.nightOutside} />
        </mesh>

        {/* Dark window frame & simple grille bars */}
        <group position={[winCx, winCy, -hd + wt * 0.45]}>
          {[-winW / 2, 0, winW / 2].map((mx) => (
            <mesh key={mx} position={[mx, 0, 0]}>
              <boxGeometry args={[0.04, winH, 0.06]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.windowFrame}
                roughness={0.52}
                metalness={0.17}
              />
            </mesh>
          ))}
          {[-winH / 2, 0, winH / 2].map((my) => (
            <mesh key={my} position={[0, my, 0]}>
              <boxGeometry args={[winW, 0.04, 0.06]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.windowFrame}
                roughness={0.52}
                metalness={0.17}
              />
            </mesh>
          ))}
        </group>

        {/* Curtain rod + navy blue curtains with cream horizontal bands (W2) */}
        <mesh
          position={[winCx, WORKSPACE_PROFILE_SPEC.windowHeadY + 0.08, -hd + wt + 0.04]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.014, 0.014, winW + 0.34, 8]} />
          <meshStandardMaterial color="#5A524C" roughness={0.42} metalness={0.5} />
        </mesh>
        {[-winW / 2 + 0.06, winW / 2 - 0.06].map((cx) => (
          <group
            key={cx}
            position={[winCx + cx, winCy - 0.02, -hd + wt + 0.04]}
          >
            <mesh>
              <boxGeometry args={[0.26, winH + 0.16, 0.036]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.curtainBase}
                roughness={0.94}
              />
            </mesh>
            {/* Subtle lighter horizontal band matching W2 */}
            <mesh position={[0, -0.34, 0.004]}>
              <boxGeometry args={[0.264, 0.14, 0.036]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.curtainBand}
                roughness={0.91}
              />
            </mesh>
          </group>
        ))}

        {/* Small generic empty red perforated basket near far corner */}
        <mesh position={[WORKSPACE_BASKET_POSITION[0], 0.17, WORKSPACE_BASKET_POSITION[2]]}>
          <cylinderGeometry args={[0.14, 0.115, 0.34, 14]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.basketRed}
            roughness={0.82}
          />
        </mesh>
      </group>

      {/* Retained structural beams carrying fan, room light & yellow swing */}
      <group name="workspace-ceiling-fixtures">
        {WS_LAYOUT.ceilingBoxes.map((b) => (
          <WsSegment
            key={b.id}
            box={b}
            color={WORKSPACE_PALETTE.ceiling}
            roughness={0.91}
          />
        ))}
        {/* Restrained neutral night tube fixture under cornice */}
        <mesh position={[-1.0, 2.61, -1.56]}>
          <boxGeometry args={[1.05, 0.045, 0.075]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.lightEmissive}
            emissive={WORKSPACE_PALETTE.lightEmissive}
            emissiveIntensity={1.35}
            roughness={0.45}
          />
        </mesh>
        <WorkspaceFan
          ambientActive={ambientActive}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Abbreviated cream stone staircase with ornamental black/gold railing */}
      <WorkspaceStair />

      {/* Yellow hanging swing chair (clean & empty, supported by ws-swing-beam!) */}
      <WorkspaceSwing
        ambientActive={ambientActive}
        reducedMotion={reducedMotion}
      />

      {/* White desk + dual displays + PC tower + accessories + 4-socket strip */}
      <WorkspaceDeskAssembly />

      {/* Black ergonomic mesh swivel chair (empty default) */}
      <WorkspaceOfficeChair />
    </group>
  );
}
