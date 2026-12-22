# Reference Room B01 — Owner's Actual Bedroom Reconstruction

> **Status:** Best-effort faithful stylized architectural reconstruction from the two owner-supplied photographs (`A` = `media_1797953955630_3ecf03ad.jpg`, `B` = `media_1797953964761_55a340b6.jpg`). Dimensions are **estimated reconstruction seeds** awaiting owner tape measurements.

## Privacy & Provenance Decisions

- Raw reference photographs were used for visual observation only and are **not** stored in `public/` or Git.
- **Framed W3 portrait:** Replaced with privacy-safe neutral abstract muted art insert (no faces/people reproduced).
- **Wardrobe mirror:** Neutral metallic reflective proxy (`#C7CDD0`), zero private room reflection captured or shipped.
- **Guitar case:** Clean matte-black nylon soft case silhouette with NO third-party brand logo text.
- **All 5 derived textures (`49.7 KiB` total)** are 100% original synthetic PNGs generated deterministically by `scripts/generate-bedroom-textures.py` (zero EXIF, zero photo pixels).

## Provisional Dimensions & Layout (Metres, Y-up)

- **Room shell (`BEDROOM_PROFILE_SPEC`):** `3.45 × 3.65 × 2.70 m` (`X ∈ [-1.725, +1.725]`, `Z ∈ [-1.825, +1.825]`, `Y ∈ [0, 2.70]`). Centered on shared stone plinth (`stageOffset: [0, 0, 0]`).
- **Openings:**
  - `W1` rear window (`Z = -1.825`): `X ∈ [-0.65, +0.63]`, `Y ∈ [0.95, 2.08]`
  - `W2` AC-side window (`X = -1.725`): `Z ∈ [-1.33, -0.12]`, `Y ∈ [0.87, 2.05]`
  - `W3` curtained doorway opening (`X = +1.725`): `Z ∈ [0.88, 1.77]`, `Y ∈ [0, 2.10]`

| ObjectId | Position `[x, y, z]` | Yaw | Asset-Local `W × H × D (m)` | Description |
|---|---|---|---|---|
| `bed` | `[-0.73, 0, -0.59]` | `0` | `1.60 × 1.08 × 2.10` | Double bed, espresso frame/headboard, rose-on-charcoal bedding, matching pillows, neatly laid folded burgundy/orange/plum blanket covering the foot half |
| `bedroom-wardrobe` | `[0.82, 0, -1.36]` | `0` | `1.26 × 2.10 × 0.58` | Dark wine-espresso wardrobe, left triple-square/triple-bar outlines, twin silver handles & locks, wavy-edge mirror proxy, 3 lower drawers |
| `nightstand` *(repurposed)* | `[1.47, 0, 0.42]` | `-π/2` | `0.62 × 0.55 × 0.44` | W3 low espresso storage chest with silver knobs, burgundy cloth runner, minimal neutral props |
| `bedroom-bench` | `[1.47, 0, -0.26]` | `-π/2` | `0.58 × 0.83 × 0.40` | Light-tan top metal-leg bench supporting slouched black nylon backpack |
| `bedroom-left-storage` | `[-1.49, 0, 1.16]` | `+π/2` | `0.52 × 1.08 × 0.42` | Narrow dark cabinet with cloth, neutral stack, and slumped dark bag |

## Cutaway & Camera Strategy

- **Primary public cutaway (`qaView="primary"`):** Shows `W1` + `W2` + ivory tile floor + all 5 floor composites, cleanly removing `W3` (and all W3-mounted fixtures: clock, framed art, guitar case, switchboard, doorway curtain) and `ceiling` (beam/fan/LED) so nothing floats or blocks the fixed `+X/+Z` orthographic camera.
- **Secondary QA views (`qaView="photo-b"` / `"full"`):** Supported directly inside `BedroomShell` for inspecting W3 and the ceiling group without adding public camera controls.
- **Profile handoff:** `AnimatedRoomObjects` triggers `onProfileChange` only after outgoing furniture finishes exiting (or immediately on mount/reduced motion/hidden tab). `morning` ↔ `closing` shares the exact same `"bedroom"` profile and poses — only lighting and HTML content change.

## Derived Original Textures (`public/textures/bedroom/`)

| File | Size | Purpose |
|---|---:|---|
| `rose-bedding.png` | `25,488 B` | Charcoal ground with oversized cream/blush/mauve/shadow roses & muted olive leaves |
| `blanket-weave.png` | `5,440 B` | Burgundy/orange/plum/cream woven throw texture |
| `ivory-tile.png` | `14,339 B` | Subtle ivory/cream vitrified floor tile (`0.60 m` repeat) with low-contrast grout |
| `clock-face.png` | `4,535 B` | Warm tan analogue clock dial with ticks, numerals `1–12`, neutral `10:10` hands |
| `chest-cloth.png` | `1,138 B` | Burgundy runner with tan ornamental border |
| **Total** | **`50,940 B` (`49.7 KiB`)** | **`< 5%` of `1 MiB` budget** |

## Owner Measurement Checklist (Highest Priority)

1. Room interior width (`W2 ↔ W3`) and depth (`W1 ↔ W4`), floor-to-ceiling height.
2. Double bed exact `W × L × mattress height` and headboard height.
3. Wardrobe `W × D × H` and gap from bed.
4. Both window openings (`W × H`, sill height, corner offsets) and W3 opening width/height.
5. Confirm whether to keep photographed bunched blanket vs. tidied, and whether to approve a privacy-reviewed framed portrait later.
