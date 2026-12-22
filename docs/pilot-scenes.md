# SP/24 Pilot Scenes — First Complete Vertical Slice

> **Status:** Provisional generic architectural representations (`7` procedural classes, `0` external GLB binaries). Not replicas of the owner's actual environments.

## Permanent Stage Frame

- **Room:** `5.20 × 4.00 × 2.75 m` (`Y = 0` floor top, rear wall interior `Z = -2.00`, left wall interior `X = -2.60`, open `+X/+Z`).
- **Window:** rear wall `X ∈ [-0.075, +1.575]`, `Y ∈ [0.90, 2.35]`.
- **Single source of geometry truth:** `src/lib/experience/renderer/assets/procedural-layout.ts` (`PILOT_PROCEDURAL_SPECS`). Both rendering (`asset-fallback.tsx`) and pure geometric tests consume these exact part definitions.

## Supported Scene Compositions (5 Chapters, 4 Layouts)

| Chapter | Room ID | Lighting | ObjectId | Anchor `[x, y, z]` | Size `W × H × D (m)` | Meshes / Est. Tris |
|---|---|---|---|---|---|---|
| `morning` | `bedroom` | `morning` | `bed` | `[-1.10, 0, -0.55]` | `0.95 × 0.65 × 2.00` | `9` / `108` |
| `morning` | `bedroom` | `morning` | `nightstand` | `[-0.28, 0, -1.18]` | `0.46 × 0.52 × 0.43` | `8` / `96` |
| `college` | `classroom` | `day` | `classroom-desk` | `[0.30, 0, 0.35]` | `1.15 × 0.75 × 0.92` | `13` / `156` |
| `college` | `classroom` | `day` | `whiteboard` | `[-1.30, 0, -1.28]` | `1.50 × 1.90 × 0.40` | `8` / `96` |
| `laboratory` | `laboratory` | `day` | `lab-workstation` | `[0.35, 0, -0.05]` | `1.30 × 1.18 × 0.68` | `11` / `132` |
| `laboratory` | `laboratory` | `day` | `whiteboard` | `[-1.10, 0, -1.28]` | `1.50 × 1.90 × 0.40` | `8` / `96` |
| `gym` | `training-room` | `evening` | `training-bench` | `[-0.40, 0, 0.15]` | `1.15 × 0.46 × 0.36` | `6` / `72` |
| `gym` | `training-room` | `evening` | `weights` | `[0.85, 0, -0.38]` | `0.66 × 0.15 × 0.15` | `6` / `272` |
| `closing` | `bedroom-night` | `night` | `bed`, `nightstand` | Identical to `morning` | Identical | `17` / `204` |

*(Pending chapters — `commute`, `library`, `memories`, `professional`, `engineering`, `creative` — remain honest empty ambient rooms with full HTML content/timeline navigation.)*

## Whiteboard Redesign (Before → After)

- **Before (Module 08/09):** `mount: "wall"`, `1.50 × 0.95 × 0.05 m`, anchored at `classroom [0, 0.9, -1.2]` and `laboratory [0.2, 0.9, -1.2]` — floating `0.80 m` forward of the rear wall (`Z = -2.0`).
- **After (Module 10):** Provisional freestanding mobile whiteboard with integral grounded steel feet (`Y: 0 → 0.04`), two uprights (`Y: 0.04 → 1.88`), lower tie crossbar, backing frame (`Y: 0.95 → 1.90`), plain muted writing face, and flush marker tray inside `D = 0.40 m`.
  - `mount: "floor"`, bottom-center pivot `Y = 0`
  - `classroom`: `[-1.30, 0, -1.28]` (`X ∈ [-2.05, -0.55]`, clear of window starting at `X = -0.075`)
  - `laboratory`: `[-1.10, 0, -1.28]` (`X ∈ [-1.85, -0.35]`, shifts `+0.20 m` smoothly along floor with shared canonical `ObjectId`)

## Additional Geometry Fixes

- **`bed`:** Seated pillow flush on mattress top (`Y = 0.46`; fixed previous `5 mm` float).
- **`nightstand`:** Added dark-wood top slab; shifted carcass `-0.005 m` in `Z` so drawer fronts fit strictly inside declared centered depth `0.43 m`.
- **`classroom-desk`:** Added grounded side tie bars and integrated rear bench seat (`D = 0.92 m`, facing `-Z` toward the board) as a single logical composite.
- **`lab-workstation`:** Added rear stretcher and grounded neutral PC chassis beneath right desk bay.
- **`weights`:** Lowered dumbbell centers from `Y = 0.08` to `Y = 0.075` so plates (`r = 0.075`) sit flush on `Y = 0` (fixed previous `5 mm` float) and tightened declared bounds to actual `0.66 × 0.15 × 0.15 m`.

## Live Review Checklist

1. Morning (`06:00`) & Closing (`03:00`): bedroom grouping, night vs morning light, identical pose continuity.
2. College (`09:00`): freestanding whiteboard clear of window, integrated desk/bench facing board.
3. Laboratory (`11:00`): distinct workstation silhouette, shared whiteboard sliding cleanly along floor.
4. Gym (`19:00`): grounded bench and dumbbells, clean negative space.
5. Rapid jumps, mid-transition reversal, same-chapter scrub, pending chapters, 2D static toggle/retry, mobile & desktop framing, zero console/WebGL errors.
