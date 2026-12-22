"use client";

import {
  WORKSPACE_DESK_SPEC,
  WORKSPACE_DEVICES,
  WORKSPACE_EXTENSION_STRIP,
} from "@/lib/experience/renderer/assets/workspace-layout";
import { sampleWorkspaceClockAngles } from "@/lib/experience/renderer/assets/workspace-ambient";
import { WORKSPACE_PALETTE } from "@/lib/experience/renderer/room/workspace-profile";

/**
 * Physical Display #1: Open silver 15-inch clamshell laptop with original
 * midnight-blue coding-style artwork (NO real code, secrets, or IDE logos).
 */
function WorkspaceLaptop() {
  return (
    <group
      name="workspace-laptop"
      position={[...WORKSPACE_DEVICES.laptopPos]}
      rotation={[0, -0.14, 0]}
    >
      {/* Silver aluminum base (grounded on desk top Y = 0) */}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.25, 0.02, 0.37]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.laptopCase}
          roughness={0.42}
          metalness={0.58}
        />
      </mesh>
      {/* Dark recessed keyboard & touchpad */}
      <mesh position={[-0.025, 0.021, 0]}>
        <boxGeometry args={[0.125, 0.004, 0.32]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.laptopDark}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0.075, 0.021, 0.01]}>
        <boxGeometry args={[0.068, 0.003, 0.105]} />
        <meshStandardMaterial color="#9E9E9B" roughness={0.45} metalness={0.4} />
      </mesh>

      {/* Rear hinge pivot (-X edge) open ~108 deg facing +X toward viewer */}
      <group position={[-0.122, 0.018, 0]} rotation={[0, 0, 0.28]}>
        {/* Lid outer silver shell */}
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.012, 0.24, 0.37]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.laptopCase}
            roughness={0.42}
            metalness={0.58}
          />
        </mesh>
        {/* Dark bezel */}
        <mesh position={[0.007, 0.12, 0]}>
          <boxGeometry args={[0.004, 0.228, 0.356]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.laptopDark}
            roughness={0.55}
          />
        </mesh>
        {/* Active coding screen surface (Physical Display #1: laptop-code) */}
        <group
          name="display-laptop-code"
          position={[0.01, 0.122, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <mesh>
            <planeGeometry args={[0.336, 0.205]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.screenCodeBg}
              emissive="#1B2838"
              emissiveIntensity={0.48}
              roughness={0.78}
            />
          </mesh>
          {/* Left file-tree sidebar pane */}
          <mesh position={[-0.142, 0, 0.002]}>
            <planeGeometry args={[0.052, 0.202]} />
            <meshBasicMaterial color="#141C27" />
          </mesh>
          {[-0.06, -0.03, 0.0, 0.03, 0.06].map((y, idx) => (
            <mesh key={y} position={[-0.142, y, 0.004]}>
              <planeGeometry args={[idx % 2 === 0 ? 0.034 : 0.024, 0.008]} />
              <meshBasicMaterial color="#586A80" />
            </mesh>
          ))}
          {/* Main editor indented pseudo-code bars */}
          {[
            { y: 0.072, x: -0.04, w: 0.11, c: "#7B9DCD" },
            { y: 0.05, x: -0.02, w: 0.14, c: "#86B4A4" },
            { y: 0.028, x: -0.01, w: 0.1, c: "#AC9BD2" },
            { y: 0.006, x: -0.03, w: 0.13, c: "#CDD4D9" },
            { y: -0.016, x: -0.02, w: 0.09, c: "#C5AB70" },
            { y: -0.038, x: -0.04, w: 0.14, c: "#7B9DCD" },
            { y: -0.06, x: -0.01, w: 0.11, c: "#86B4A4" },
            { y: -0.08, x: -0.03, w: 0.08, c: "#AC9BD2" },
          ].map((line) => (
            <mesh key={line.y} position={[line.x, line.y, 0.003]}>
              <planeGeometry args={[line.w, 0.009]} />
              <meshBasicMaterial color={line.c} />
            </mesh>
          ))}
          {/* Narrow right summary/notes pane */}
          <mesh position={[0.138, 0, 0.002]}>
            <planeGeometry args={[0.058, 0.202]} />
            <meshBasicMaterial color="#17202C" />
          </mesh>
          {[0.05, 0.02, -0.02, -0.05].map((y) => (
            <mesh key={y} position={[0.138, y, 0.004]}>
              <planeGeometry args={[0.038, 0.008]} />
              <meshBasicMaterial color="#6A8098" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

/**
 * Physical Display #2: Single external black flat monitor split 60/40
 * simultaneously into Analytics/Graphs (left 60%) + Music/Songs (right 40%).
 */
function WorkspacePcMonitor() {
  return (
    <group
      name="workspace-pc-monitor"
      position={[...WORKSPACE_DEVICES.pcMonitorPos]}
    >
      {/* Grounded stand pedestal base */}
      <mesh position={[0, 0.009, 0]}>
        <boxGeometry args={[0.16, 0.018, 0.2]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.pcMonitorFrame}
          roughness={0.58}
        />
      </mesh>
      {/* Center neck */}
      <mesh position={[-0.03, 0.13, 0]}>
        <boxGeometry args={[0.034, 0.24, 0.056]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.pcMonitorFrame}
          roughness={0.58}
        />
      </mesh>
      {/* Single monitor bezel housing (0.53 Z x 0.32 Y) facing +X */}
      <group position={[0.008, 0.31, 0]}>
        <mesh>
          <boxGeometry args={[0.036, 0.32, 0.53]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.pcMonitorFrame}
            roughness={0.58}
          />
        </mesh>

        {/* ONE active screen surface split 60% analytics / 40% music */}
        <group
          name="display-pc-split"
          position={[0.02, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          {/* Full active canvas backing (0.49 wide x 0.28 tall) */}
          <mesh>
            <planeGeometry args={[0.49, 0.28]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.screenAnalyticsBg}
              emissive="#1C2B38"
              emissiveIntensity={0.46}
              roughness={0.78}
            />
          </mesh>

          {/* Left 60% — Analytics / Graphs pane (x: -0.245 -> +0.049, center -0.098, w=0.294) */}
          <group position={[-0.098, 0, 0.002]}>
            {/* Quiet chart grid lines */}
            {[-0.07, -0.02, 0.03, 0.08].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <planeGeometry args={[0.26, 0.003]} />
                <meshBasicMaterial color="#2D4252" />
              </mesh>
            ))}
            {/* Summary metric blocks at top */}
            {[-0.085, 0, 0.085].map((x, idx) => (
              <mesh key={x} position={[x, 0.105, 0.001]}>
                <planeGeometry args={[0.07, 0.028]} />
                <meshBasicMaterial color={idx === 0 ? "#2E4E60" : "#273E4D"} />
              </mesh>
            ))}
            {/* Abstract teal/blue rising line chart curve */}
            {[
              { x: -0.1, y: -0.02, r: 0.28, w: 0.055 },
              { x: -0.05, y: 0.0, r: 0.45, w: 0.055 },
              { x: 0.0, y: 0.01, r: -0.2, w: 0.055 },
              { x: 0.05, y: 0.032, r: 0.5, w: 0.065 },
              { x: 0.1, y: 0.052, r: 0.18, w: 0.045 },
            ].map((seg, i) => (
              <mesh key={i} position={[seg.x, seg.y, 0.002]} rotation={[0, 0, seg.r]}>
                <planeGeometry args={[seg.w, 0.01]} />
                <meshBasicMaterial color="#67B8B8" />
              </mesh>
            ))}
            {/* Lower bar chart columns */}
            {[-0.1, -0.06, -0.02, 0.02, 0.06, 0.1].map((x, idx) => {
              const h = [0.04, 0.065, 0.05, 0.08, 0.06, 0.09][idx];
              return (
                <mesh key={x} position={[x, -0.12 + h / 2, 0.001]}>
                  <planeGeometry args={[0.022, h]} />
                  <meshBasicMaterial color={idx === 5 ? "#6AA8C2" : "#3E6B7E"} />
                </mesh>
              );
            })}
          </group>

          {/* Fine vertical pane divider at 60/40 seam (x = +0.049) */}
          <mesh position={[0.049, 0, 0.003]}>
            <planeGeometry args={[0.005, 0.275]} />
            <meshBasicMaterial color="#40505E" />
          </mesh>

          {/* Right 40% — Music / Songs pane (x: +0.049 -> +0.245, center +0.147, w=0.196) */}
          <group position={[0.147, 0, 0.002]}>
            <mesh>
              <planeGeometry args={[0.194, 0.278]} />
              <meshBasicMaterial color={WORKSPACE_PALETTE.screenMusicBg} />
            </mesh>
            {/* Abstract dusk-blue / amber square cover artwork */}
            <mesh position={[0, 0.068, 0.001]}>
              <planeGeometry args={[0.095, 0.095]} />
              <meshBasicMaterial color="#3B5B7D" />
            </mesh>
            <mesh position={[0.014, 0.055, 0.002]}>
              <planeGeometry args={[0.062, 0.048]} />
              <meshBasicMaterial color="#C88A55" />
            </mesh>
            {/* Track title / artist placeholder strokes */}
            <mesh position={[0, 0.0, 0.002]}>
              <planeGeometry args={[0.12, 0.011]} />
              <meshBasicMaterial color="#DCE0E6" />
            </mesh>
            <mesh position={[0, -0.02, 0.002]}>
              <planeGeometry args={[0.085, 0.008]} />
              <meshBasicMaterial color="#8A96A6" />
            </mesh>
            {/* Minimal track list rows */}
            {[-0.052, -0.072, -0.092].map((y, idx) => (
              <mesh key={y} position={[-0.01, y, 0.002]}>
                <planeGeometry args={[idx === 1 ? 0.13 : 0.11, 0.007]} />
                <meshBasicMaterial color={idx === 0 ? "#85B2A2" : "#627080"} />
              </mesh>
            ))}
            {/* Calm progress bar motif */}
            <mesh position={[0, -0.118, 0.002]}>
              <planeGeometry args={[0.14, 0.006]} />
              <meshBasicMaterial color="#3D4655" />
            </mesh>
            <mesh position={[-0.026, -0.118, 0.003]}>
              <planeGeometry args={[0.088, 0.006]} />
              <meshBasicMaterial color="#C89E5D" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * Owner's white practical two-pedestal desk with left drawers, right open
 * shelves holding black PC tower, tucked pull-out tray, dual powered-on
 * displays, personal accessories (clock, pen cup, red speaker, folding stand),
 * and EXACTLY ONE tidy white four-socket extension strip.
 */
export function WorkspaceDeskAssembly() {
  const { centerX, centerZ, depthX, widthZ, topY, thickness } =
    WORKSPACE_DESK_SPEC;
  const clockAngles = sampleWorkspaceClockAngles(1380); // 23:00 engineering canonical time

  return (
    <group name="workspace-desk-assembly">
      {/* Main white laminate tabletop (Y: 0.728 -> 0.76) */}
      <group name="workspace-desk">
        <mesh position={[centerX, topY - thickness / 2, centerZ]} receiveShadow>
          <boxGeometry args={[depthX, thickness, widthZ]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.deskLaminate}
            roughness={0.58}
          />
        </mesh>
        {/* Front thin edge band */}
        <mesh position={[centerX + depthX / 2 + 0.004, topY - thickness / 2, centerZ]}>
          <boxGeometry args={[0.008, thickness, widthZ]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.deskEdge}
            roughness={0.64}
          />
        </mesh>

        {/* Left (+Z end) closed white drawer cabinet with 2 brushed silver pulls */}
        <group position={[centerX - 0.02, 0.364, centerZ + widthZ / 2 - 0.2]}>
          <mesh receiveShadow>
            <boxGeometry args={[0.6, 0.728, 0.38]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.deskLaminate}
              roughness={0.62}
            />
          </mesh>
          {[0.2, -0.02].map((dy) => (
            <mesh key={dy} position={[0.305, dy, 0]}>
              <boxGeometry args={[0.012, 0.012, 0.14]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.deskHandle}
                roughness={0.35}
                metalness={0.65}
              />
            </mesh>
          ))}
        </group>

        {/* Right (-Z end) open shelf unit holding separate black PC tower */}
        <group position={[centerX - 0.02, 0, centerZ - widthZ / 2 + 0.22]}>
          {/* Left & right vertical white side walls */}
          {[-0.2, 0.2].map((sz) => (
            <mesh key={sz} position={[0, 0.364, sz]}>
              <boxGeometry args={[0.6, 0.728, 0.022]} />
              <meshStandardMaterial
                color={WORKSPACE_PALETTE.deskLaminate}
                roughness={0.62}
              />
            </mesh>
          ))}
          {/* Bottom & middle shelf planes */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.6, 0.024, 0.4]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.underdeskInterior}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[0, 0.37, 0]}>
            <boxGeometry args={[0.6, 0.022, 0.4]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.underdeskInterior}
              roughness={0.78}
            />
          </mesh>
          {/* Rear modest backing */}
          <mesh position={[-0.29, 0.364, 0]}>
            <boxGeometry args={[0.02, 0.728, 0.4]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.underdeskInterior}
              roughness={0.8}
            />
          </mesh>
          {/* Tucked pull-out tray ledge under tabletop (W1 signature) */}
          <mesh position={[0.08, 0.69, 0]}>
            <boxGeometry args={[0.48, 0.018, 0.38]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.deskLaminate}
              roughness={0.62}
            />
          </mesh>
          {/* Lower shelf muted books + small steel dish + plain bottle */}
          <mesh position={[0.05, 0.075, -0.06]}>
            <boxGeometry args={[0.24, 0.05, 0.16]} />
            <meshStandardMaterial color="#4B6A4A" roughness={0.86} />
          </mesh>
          <mesh position={[0.14, 0.08, 0.09]}>
            <cylinderGeometry args={[0.055, 0.045, 0.036, 12]} />
            <meshStandardMaterial color="#9E9F9E" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[0.1, 0.13, -0.08]}>
            <cylinderGeometry args={[0.032, 0.032, 0.14, 10]} />
            <meshStandardMaterial color="#4C678A" roughness={0.5} />
          </mesh>
        </group>

        {/* Modesty back panel across knee opening */}
        <mesh position={[centerX - 0.3, 0.48, centerZ + 0.02]}>
          <boxGeometry args={[0.022, 0.48, 0.88]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.underdeskInterior}
            roughness={0.8}
          />
        </mesh>
      </group>

      {/* Separate black PC tower inside right open shelf (facing +X) */}
      <group
        name="workspace-pc-tower"
        position={[...WORKSPACE_DEVICES.pcTowerPos]}
      >
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.36, 0.36, 0.19]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.pcTower}
            roughness={0.65}
            metalness={0.12}
          />
        </mesh>
        {/* Subtle front grille slot & tiny power indicator */}
        <mesh position={[0.182, 0.16, 0]}>
          <boxGeometry args={[0.006, 0.24, 0.14]} />
          <meshStandardMaterial color="#181A1D" roughness={0.78} />
        </mesh>
        <mesh position={[0.184, 0.31, 0.05]}>
          <sphereGeometry args={[0.006, 8, 8]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.led}
            emissive={WORKSPACE_PALETTE.led}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>

      {/* Physical Displays #1 & #2 */}
      <WorkspaceLaptop />
      <WorkspacePcMonitor />

      {/* External black keyboard */}
      <mesh
        name="workspace-keyboard"
        position={[
          WORKSPACE_DEVICES.pcKeyboardPos[0],
          0.769,
          WORKSPACE_DEVICES.pcKeyboardPos[2],
        ]}
      >
        <boxGeometry args={[0.135, 0.018, 0.42]} />
        <meshStandardMaterial
          color={WORKSPACE_PALETTE.keyboardMouse}
          roughness={0.67}
        />
      </mesh>

      {/* Black cloth mouse mat + dark mouse */}
      <group
        name="workspace-mouse-mat"
        position={[...WORKSPACE_DEVICES.mouseMatPos]}
      >
        <mesh position={[0, 0.003, 0]}>
          <boxGeometry args={[0.22, 0.006, 0.25]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.mouseMat}
            roughness={0.95}
          />
        </mesh>
        <mesh position={[0.01, 0.02, 0.01]} scale={[1.3, 0.55, 0.9]}>
          <sphereGeometry args={[0.032, 10, 8]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.keyboardMouse}
            roughness={0.58}
          />
        </mesh>
      </group>

      {/* Empty folded silver X-shaped laptop stand (matching W1!) */}
      <group
        name="workspace-folding-stand"
        position={[...WORKSPACE_DEVICES.foldingStandPos]}
        rotation={[0, 0.22, 0]}
      >
        {[-0.08, 0.08].map((z) => (
          <mesh key={z} position={[0, 0.006, z]}>
            <boxGeometry args={[0.22, 0.01, 0.018]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.foldingStand}
              roughness={0.42}
              metalness={0.62}
            />
          </mesh>
        ))}
        {[-0.45, 0.45].map((rot) => (
          <mesh key={rot} position={[0, 0.007, 0]} rotation={[0, rot, 0]}>
            <boxGeometry args={[0.016, 0.008, 0.22]} />
            <meshStandardMaterial
              color={WORKSPACE_PALETTE.foldingStand}
              roughness={0.42}
              metalness={0.62}
            />
          </mesh>
        ))}
      </group>

      {/* Pale natural wood round analog clock (hands synced to 23:00!) */}
      <group
        name="workspace-clock"
        position={[...WORKSPACE_DEVICES.clockPos]}
        rotation={[0, Math.PI / 2 - 0.18, 0]}
      >
        <mesh position={[0, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.046, 0.046, 0.04, 18]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.clockWood}
            roughness={0.66}
          />
        </mesh>
        <mesh position={[0, 0.048, 0.022]}>
          <circleGeometry args={[0.038, 16]} />
          <meshStandardMaterial color="#EFEADF" roughness={0.8} />
        </mesh>
        {/* Hour hand */}
        <mesh
          position={[0, 0.048, 0.024]}
          rotation={[0, 0, clockAngles.hourRad]}
        >
          <boxGeometry args={[0.004, 0.022, 0.002]} />
          <meshBasicMaterial color="#2A2622" />
        </mesh>
        {/* Minute hand */}
        <mesh
          position={[0, 0.048, 0.025]}
          rotation={[0, 0, clockAngles.minuteRad]}
        >
          <boxGeometry args={[0.003, 0.03, 0.002]} />
          <meshBasicMaterial color="#2A2622" />
        </mesh>
      </group>

      {/* Brown slatted wooden pen cup with muted pens */}
      <group
        name="workspace-pen-cup"
        position={[...WORKSPACE_DEVICES.penCupPos]}
      >
        <mesh position={[0, 0.048, 0]}>
          <cylinderGeometry args={[0.04, 0.036, 0.096, 12]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.penHolder}
            roughness={0.78}
          />
        </mesh>
        {[
          { x: -0.012, z: 0.01, c: "#344B66", r: 0.12 },
          { x: 0.012, z: -0.01, c: "#8F4A42", r: -0.15 },
          { x: 0.0, z: 0.012, c: "#4F6B54", r: 0.08 },
        ].map((p, idx) => (
          <mesh key={idx} position={[p.x, 0.11, p.z]} rotation={[p.r, 0, 0.08]}>
            <cylinderGeometry args={[0.005, 0.005, 0.09, 6]} />
            <meshStandardMaterial color={p.c} roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Red cylindrical portable speaker (muted red shell, dark grille, handle) */}
      <group
        name="workspace-red-speaker"
        position={[...WORKSPACE_DEVICES.speakerPos]}
        rotation={[0, -0.35, 0]}
      >
        <mesh position={[0, 0.048, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.048, 0.048, 0.125, 16]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.speakerRed}
            roughness={0.67}
          />
        </mesh>
        <mesh position={[0.064, 0.048, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.042, 0.042, 0.008, 14]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.speakerGrille}
            roughness={0.72}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 0.102, 0]}>
          <boxGeometry args={[0.085, 0.014, 0.022]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.speakerRed}
            roughness={0.67}
          />
        </mesh>
      </group>

      {/* EXACTLY ONE tidy white 4-socket extension strip with 4 visible recesses */}
      <group
        name="workspace-extension-strip"
        position={[...WORKSPACE_EXTENSION_STRIP.position]}
      >
        <mesh>
          <boxGeometry args={[...WORKSPACE_EXTENSION_STRIP.size]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.extensionStrip}
            roughness={0.65}
          />
        </mesh>
        {[-0.09, -0.03, 0.03, 0.09].map((sz, idx) => (
          <mesh key={idx} position={[0.025, 0, sz]}>
            <boxGeometry args={[0.006, 0.028, 0.036]} />
            <meshStandardMaterial color="#25282B" roughness={0.8} />
          </mesh>
        ))}
        {/* Restrained neat bundled cord dropping cleanly from strip */}
        <mesh position={[0, -0.26, -0.1]}>
          <cylinderGeometry args={[0.006, 0.006, 0.52, 6]} />
          <meshStandardMaterial
            color={WORKSPACE_PALETTE.cable}
            roughness={0.75}
          />
        </mesh>
      </group>
    </group>
  );
}
