# Reference Environment C06 — GYM / Evening Training

**Status:** Local implementation complete; live browser visual verification `NOT VERIFIED` (`DevToolsActivePort` unavailable in automation environment).  
**Brief:** `module-work/room-gym.md`  
**Chapter / Room:** `gym` → `training-room` (`src/data/` unchanged)

---

## 1. Strict No-Promotions & Privacy Compliance

- **Zero sponsors, zero logos, zero facility branding, zero promotional signage** anywhere in geometry, materials, comments, textures, or tests.
- All reference wall graphics, watermarks, commercial slogans, posters, and column cladding decals from the three uploaded photos were excluded and replaced with plain matte graphite panels, neutral cream columns, and a plain unlettered warm amber bulkhead strip (`#C18649`).
- All equipment is generic and unbranded with zero kg/lb labels, product model numbers, or workout prescriptions.
- All 5 human figures are original anonymous silhouettes in plain solid athletic clothing.

## 2. Dimensions, Normalization & Three Floor Zones

- **Local dimensions:** `9.40 m (X) × 7.30 m (Z) × 3.20 m (Y)`, wall thickness `0.16 m`, interior clear `X: [-4.54, +4.54]`, `Z: [-3.49, +3.49]`, floor top strictly at `Y = 0`.
- **Single uniform isotropic scale:** Root `<group name="gym-c06-normalized" scale={[0.53, 0.53, 0.53]}>` → external hull **`4.982 × 3.869 × 1.696 m`**, centered inside the shared `5.20 × 4.00 × 2.75 m` plinth.
- **Three non-overlapping floor zones:**
  1. **Charcoal & slate rubber tiles:** Single `InstancedMesh` (`16 × 12` alternating tiles, `Y = 0.002`).
  2. **Muted olive-green turf strip:** `X: [-2.50, +4.54]`, `Z: [+0.75, +2.35]` (`Y = 0.004`), containing the unbranded blue step platform and dark exercise mat.
  3. **Warm wood studio edge:** `X: [-0.80, +4.54]`, `Z: [+2.35, +3.49]` (`Y = 0.004`), kept completely **empty & unobstructed**.
- **Mirror wall proxy disclosure:** Far `-Z` wall uses segmented cool-grey metallic proxy panels (`#B0B9B9`, `metalness: 0.65`, `roughness: 0.24`) — a lightweight stylized approximation, **not** planar raytraced reflection, with zero duplicated fake actors.

## 3. Equipment & Single-Owner Dumbbell Inventory

- **Two-tier steel dumbbell rack (`[-1.75, 0, -3.09]`):** Holds **20** parked dumbbells; **4** held by actors (`G-P1` upper pair 2, `G-P2` upper pair 5) leaving exact vacant slots — **`24` total logical IDs**, zero duplicates!
- **Benches:** Adjustable incline bench A (`[-1.80, 0, -1.55]`, occupied by `G-P1`) and flat bench B (`[+0.18, 0, -1.25]`, empty).
- **Silver/grey cable station (`[-3.95, 0, +0.65]`):** Dual towers, static & animated plate stacks, pulley guide, bounded moving handle synchronized with `G-P3`.
- **Two distinct red-framed seated strength machines:** `M1` (`[+2.85, 0, -2.05]`, occupied by `G-P4`, linked pivoting padded lever) and `M2` (`[+3.10, 0, -0.15]`, empty).
- **Turf props:** Blue aerobic step (`[-1.80, 0, +1.43]`) and thin dark exercise mat (`[+0.65, 0, +1.55]`, occupied by `G-P5`).
- **Retained ceiling:** Dark charcoal recess (`#26292A`) framed by pale cream beams (`#CAC2B2`), `6` luminous square LED downlights, and simplified unbranded cassette AC unit.

## 4. Textures, Ambient Motion & Module 11 Anchors

- **Zero external raster textures / zero GLBs:** Solid PBR + instanced rubber floor (`0` bytes added under `public/`).
- **Single demand-mode ambient gate:** `AnimatedRoomObjects` enables invalidation only when `isGymAmbientActive` (`profile === "gym" && documentVisible && !reducedMotion`). Drives `G-P1` bench press offset, cable handle/stack travel, and `M1` lever angle. Zero audio, timers, or independent `requestAnimationFrame` loops.
- **Canonical IDs (untouched in `src/data/`):** chapter `gym`, room `training-room`, profile `gym-c06`, objects `training-bench` & `weights`.
- **Stable scene group anchors:** `gym-c06-normalized`, `gym-dumbbell-rack`, `gym-bench-incline-a`, `gym-bench-flat-b`, `gym-cable-station`, `gym-red-machine-m1`, `gym-red-machine-m2`, `gym-turf-props`, `gym-step-blue`, `gym-turf-mat`, `gym-zone-turf`, `gym-zone-wood`, `gym-amber-bulkhead`, `gym-actors`, `G-P1..G-P5`, `gym-db-*`.
