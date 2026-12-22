# SP/24 Photo-Reference Intake Guide

This checklist helps the owner supply photographs and measurements so temporary generic procedural furniture can later be replaced by faithful, stylized architectural representations of the owner's actual environments.

> **Privacy rule:** Do **not** place raw private photographs, EXIF/GPS metadata, documents, addresses, screens with sensitive info, or identifiable third parties into `public/` or Git. Keep raw references local/private and approve only derived 3D assets before publication.

## 1. Priority Order & Capture Angles

1. **Bedroom & Workspace (start here):**
   - 4 corner/wide shots showing room layout and openings.
   - Perpendicular wall views (avoid extreme wide-angle distortion).
   - Front, side, and close-up views of key furniture (`bed`, `nightstand`, `lab-workstation` / desk).
   - Optional daylight + night lighting photos to calibrate matte color warmth.
2. **Classroom / Lab & Gym (representative sections):**
   - Capture only permitted angles representing one architectural corner matching the `5.20 × 4.00 × 2.75 m` cutaway stage.
   - Avoid identifiable people, restricted areas, signage/documents, and personal records.

## 2. Helpful Measurements (with tape/reference scale)

- Room interior width, depth, wall height; window/door positions and sill heights.
- Per key object: overall `W × H × D` in cm/m, leg/base style, approximate seat/tabletop height.
- Note clearly whether each figure is **measured**, **estimated from reference**, or **deliberately simplified**.

## 3. Per-Object Replacement Ledger

| Canonical ObjectId | Private Photo Label | Observed Silhouette / Material | Approx. Scale (`W×H×D m`) | Mount | Source Choice (CC0 / Original) | Approved |
|---|---|---|---|---|---|---|
| `bed` | *(pending)* | *(pending)* | `0.95×0.65×2.00` (provisional) | floor | TBD | No |
| `nightstand` | *(pending)* | *(pending)* | `0.46×0.52×0.43` (provisional) | floor | TBD | No |
| `classroom-desk` | *(pending)* | *(pending)* | `1.15×0.75×0.92` (provisional) | floor | TBD | No |
| `whiteboard` | *(pending)* | *(pending)* | `1.50×1.90×0.40` (provisional) | floor | TBD (re-verify wall vs stand) | No |
| `lab-workstation` | *(pending)* | *(pending)* | `1.30×1.18×0.68` (provisional) | floor | TBD | No |
| `training-bench` | *(pending)* | *(pending)* | `1.15×0.46×0.36` (provisional) | floor | TBD | No |
| `weights` | *(pending)* | *(pending)* | `0.66×0.15×0.15` (provisional) | floor | TBD | No |

## 4. Replacement Contract (No Engine Rewrite Needed)

1. Normalize each approved replacement model to metres, Y-up, Euler `XYZ`, bottom-center pivot `Y = 0` (or verified wall pivot if a real wall-mounted whiteboard is confirmed).
2. Export single-file embedded glTF 2.0 `.glb` to `public/models/<asset-id>.glb` and pass `node scripts/inspect-models.mjs`.
3. Record provenance/license in `assets/licenses/models.md`.
4. Update `src/data/assets.ts`, `src/data/objects.ts`, `RENDERER_MODEL_CATALOG` (`src/lib/experience/renderer/assets/manifest.ts`), and canonical `src/data/rooms.ts` transforms if needed.
5. `TimeController`, `TransitionLifecycle`, `AnimatedRoomObjects`, and Module 11 interaction IDs stay unchanged.
