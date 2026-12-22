# Reference Environment C03 — LABORATORY / Computer Laboratories

**Status:** Local implementation complete (`L1` primary profile); live browser visual verification `NOT VERIFIED` (`DevToolsActivePort` unavailable in automation environment).  
**Brief:** `module-work/room-laboratory.md`  
**Chapter / Room:** `laboratory` → `laboratory` (`src/data/` unchanged)

---

## 1. Reference Authority & Privacy

- **Primary model (`L1`):** Empty computer laboratory typology — pale smooth floor (`#C5C2BD`), off-white plaster walls (`#E1DAD6`), three dark charcoal-taupe flat roller blinds (`#746B68`), continuous pale laminate perimeter benches + double-sided central island with dark edging (`#4C4947`), unbranded black flat monitors on pedestal stands, keyboards/mice/cables, signature burgundy upholstered swivel chairs (`#6B2035`) with matte black shells, arms, gas-lift columns, and 5-star rolling bases, high white split AC unit, navy cloth noticeboard (`#182747`), generic shallow dark wall enclosure, and foreground instructor table + empty burgundy chair.
- **Activity & ceiling inference (`L2`):** Occupant activity and the retained far-side ceiling strip carrying three 3-blade fans, four linear tube fittings, and a white/grey ceiling projector are explicitly inferred from L2.
- **Privacy & data integrity:** Zero raw reference photos, student faces, names, IDs, campus logos, real terminal output, proprietary OS screenshots, or fabricated specs/grades/projects ship in the repository. All 14 seated students and 1 standing mentor are original anonymous figures; all 5 screen variants are abstract layered geometry.
- **Session limitation note:** The three raw `.webp` files listed in `module-work/room-laboratory.md` Section 1.1 were not directly attached to the execution message; reconstruction followed the brief's extracted dimensions, topology notes, and sampled sRGB palette table verbatim.

## 2. Dimensions, Normalization & Cutaway

- **Local dimensions:** `8.80 m (X) × 7.50 m (Z) × 3.25 m (Y)`, wall thickness `0.16 m`, interior clear bounds `X: [-4.24, +4.24]`, `Z: [-3.59, +3.59]`, floor top strictly at `Y = 0`.
- **Single uniform isotropic normalization:** Root `<group name="laboratory-c03-normalized" scale={[0.51, 0.51, 0.51]}>` maps local geometry to an external stage hull of **`4.488 × 3.825 × 1.6575 m`**, fitting cleanly inside the shared `5.20 × 4.00 × 2.75 m` plinth with `+0.356 m` (X) and `+0.0875 m` (Z) clearance per side.
- **Cutaway walls:** Far window wall (`Z = -3.75`) and instructor front wall (`X = -4.40`) render solid; rear (`+X`) and near (`+Z`) walls stay open while the near perimeter bench (`N1..N5`) remains independently grounded on black steel leg frames.

## 3. Workstation Plan & Clearances

- **18 workstations (`F5`, `N5`, `I-a4`, `I-b4`):**
  - Far perimeter (`F1..F5`): `X = -2.25, -1.10, +0.05, +1.20, +2.35`, bench `Z = -3.21` (`0.68 m` deep), chair `Z = -2.53` facing `-Z`
  - Near perimeter (`N1..N5`): same `X`, bench `Z = +3.21` (freestanding), chair `Z = +2.53` facing `+Z`
  - Central double-sided island (`I1a..I4a`, `I1b..I4b`): `X = -1.60, -0.42, +0.76, +1.94`, total depth `1.28 m` with central data/power spine (`Z = 0`), back-to-back monitor separation `0.32 m` center-to-center
- **Clear aisles:** With chair 5-star caster radius `0.32 m`, clear aisle A (`-2.21..-1.31`) = **`0.90 m`** and clear aisle B (`+1.31..+2.21`) = **`0.90 m`**.
- **Instructor zone:** Desk `[-3.28, 0, -0.75]` (`0.60 × 1.20 m`, pale paper folder), empty burgundy swivel chair `[-3.87, 0, -0.75]` rotated `rotationY = +Math.PI / 2` to face `+X` into the desk, standing mentor `[-3.25, 0, +1.65]` facing `+X`.
- **Front wall (`-X`):** Plain satin whiteboard (`Z = +1.60`), navy noticeboard (`Z = -0.80`), shallow dark equipment enclosure (`Z = -2.10`) — non-overlapping Z spans.

## 4. Population, Screens & Ambient Motion

- **Exact occupancy (`14/18` occupied + `1` mentor, `4` empty):**
  - `F`: `T, T, E, R, T`
  - `N`: `T, E, T, N, R`
  - `I-a`: `T, R, E, N`
  - `I-b`: `D, D, T, E` (`I1b`/`I2b` symmetric pair facing slightly inward)
  - Counts: `T=7, R=3, N=2, D=2, E=4`.
- **5 original procedural screen variants:** `dark-editor`, `light-docs`, `abstract-chart`, `paired-panes`, `inactive`. Zero external textures, zero reload blackouts under `frameloop="demand"`.
- **Single demand-mode ambient gate:** `AnimatedRoomObjects` drives invalidation only when `isCommuteAmbientActive || isClassroomAmbientActive || isLaboratoryAmbientActive` (`profile === "laboratory" && documentVisible && !reducedMotion`). Drives 3 ceiling fans (`0.50 rev/s`), subtle typing wrist motion, and calm mentor arm gestures. Zero independent `requestAnimationFrame` loops, audio, or floating text.

## 5. Documented Alternative Variants (NOT Runtime Chapters)

Per `module-work/room-laboratory.md` Section 10, these remain **documentation-only specifications** and are **not** mixed into L1 or exposed as new runtime chapters/toggles:
- **`lab-silver-aio` (`L2`):** Parallel double-sided islands with silver-backed all-in-one displays, pale keyboards/mice, white cable runs, tall black gridded windows (no dark roller blinds), burgundy swivel chairs.
- **`lab-perimeter` (`L3`):** Long perimeter-only benches around a wide glossy light square-tiled central walkway (`#E4E2CA`), warm beige-olive walls (`#D4CBA2`), gold curtains, white one-piece molded plastic chairs, suspended panel ceiling grid.

## 6. Module 11 Handoff Anchors

- Canonical IDs (untouched in `src/data/`): chapter `laboratory`, room `laboratory`, profile `laboratory-c03-l1`, objects `lab-workstation`, `whiteboard`.
- Stable scene groups: `laboratory-c03-normalized`, `laboratory-far-wall`, `laboratory-teaching-wall`, `laboratory-ceiling-fixtures`, `laboratory-projector`, `laboratory-workstations`, `lab-slot-<F1..F5|N1..N5|I1a..I4a|I1b..I4b>`, `lab-monitor-<slot>`, `lab-chair-<slot>`, `lab-wall-whiteboard`, `lab-navy-noticeboard`, `lab-wall-enclosure`, `lab-split-ac`, `laboratory-instructor-zone`, `lab-instructor-chair`, `lab-mentor`.
