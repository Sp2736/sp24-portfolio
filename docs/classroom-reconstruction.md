# Reference Environment C02 — COLLEGE / The Classroom

**Status:** Local implementation complete; live browser visual verification `NOT VERIFIED` (`DevToolsActivePort` unavailable in automation environment).  
**Brief:** `module-work/room-classroom.md`  
**Chapter / Room:** `college` → `classroom` (canonical `src/data/` unchanged)

---

## 1. Reference Authority & Privacy

- **Primary visual authority (Photo A):** Conventional occupied college classroom — warm off-white plaster walls, tall dark-framed gridded windows along the far wall, long deep burgundy-brown pleated curtains, white/cream laminate two-person writing desks with thin reddish-brown edge banding and dark steel frames, muted light-grey/taupe chair panels, smooth olive-grey floor, retained ceiling strip/beams with three 3-blade fans, linear fluorescent-style tube fittings, two unbranded white split AC units, and a dark ceiling-mounted projector.
- **Excluded from primary model (Photo B):** Auditorium upholstered cinema seating, wood wall panels, carpet, and dropped grid ceiling are **not** mixed into C02.
- **Secondary teaching-wall reference only (Photo C):** Informs the inferred `-X` front teaching wall — plain blank satin whiteboard with dark frame and tray, central rolled projection screen casing (retracted), and a light-timber instructor lectern holding a closed unbranded dark laptop.
- **Privacy & data integrity:** Raw reference photographs were **not** copied into `public/` or tracked files. Zero student likenesses, names, IDs, campus logos, grades, attendance records, or fabricated lecture text exist in the scene. All 20 seated students and 1 standing lecturer are original anonymous stylized figures.
- **Session limitation note:** The raw classroom reference `.webp` attachments listed in `module-work/room-classroom.md` Section 1.1 were not directly attached to the execution message; reconstruction followed the brief's extracted measurements, topology notes, and sampled RGB/sRGB palette table verbatim.

## 2. Dimensions, Normalization & Cutaway

- **Local architectural dimensions:** `7.80 m (X) × 6.00 m (Z) × 3.30 m (Y)`, wall thickness `0.16 m`, interior clear bounds `X: [-3.74, +3.74]`, `Z: [-2.84, +2.84]`, floor top flush at `Y = 0`.
- **Uniform isotropic normalization:** Single root scale `0.64` on `<group name="classroom-c02-normalized">` maps local coordinates to an external stage hull of **`4.992 × 3.840 × 2.112 m`**, centered inside the shared `5.20 × 4.00 × 2.75 m` plinth with `+0.104 m` (X) and `+0.080 m` (Z) side margin per side. No anisotropic scaling is applied to furniture or people.
- **Cutaway walls:** Far window wall (`Z = -3.00`, 3 real tall apertures at `X = -1.75, +0.10, +1.95`, `Y = 0.85..2.75`) and front teaching wall (`X = -3.90`) are rendered solid; rear (`+X`) and near (`+Z`) sides remain open for the fixed orthographic camera.
- **Retained ceiling strip:** Narrow far-side strip (`Z = -2.84..-1.39`, `Y = 3.18..3.30`) plus front and mid transverse beams physically carry 3 ceiling fans, 4 linear tube fittings, and the projector downrod. Curtains hang from rods at `Y = 2.92` with lower hems at `Y = 0.88` (strictly above `0.75 m` desktop height).

## 3. Furniture & Station Plan

- **12 matched two-person writing stations** (`4 rows × 3 banks`, `24 unique seat slots`):
  - Row centers (`X`): `R1 = -1.40`, `R2 = -0.12`, `R3 = +1.16`, `R4 = +2.44` (`1.28 m` pitch)
  - Bank centers (`Z`): `L = -2.10`, `C = 0.00`, `R = +2.10` (`1.36 m` wide desktops → **`0.74 m` internal aisles**)
- **Per station:** Laminate top (`0.50 × 1.36 m`, `Y = 0.75`), reddish-brown edge banding, dark steel side frames + front modesty tie, two separate grounded chairs (`seat top Y = 0.45`, light-grey/taupe back panels, dark legs), open notebooks/pens for writing & reading students, and 3 deterministic tucked backpacks (`R1-L`, `R2-C`, `R3-R`).

## 4. Anonymous Population & Ambient Motion

- **Exact occupancy (`20/24` seats + `1` lecturer):**

| Row | Far (`L`) | Center (`C`) | Near (`R`) |
|---|---|---|---|
| R1 | W, L | Q, W | L, E |
| R2 | L, R | W, L | D, D |
| R3 | W, L | R, W | W, E |
| R4 | L, E | W, L | R, E |

Counts: `W=7, L=7, R=3, Q=1, D=2, E=4`.
- **Single demand-mode ambient gate:** `AnimatedRoomObjects` drives invalidation when `isCommuteAmbientActive(...) || isClassroomAmbientActive(...)`. Outside `college`, when hidden, in 2D mode, or under `prefers-reduced-motion: reduce`, invalidation stops completely.
- **Motion bounds:** 3 ceiling fans (`0.55 rev/s`, swept radius `0.54 m`), 1 lecturer arm gesture (`~1.4 s` gesture / `~5.6 s` rest), 1 raised-hand student (`R1-C-a`, raise/hold/lower envelope). No floating speech bubbles, text glyphs, audio, or independent `requestAnimationFrame` loops.

## 5. Textures, Reload Safety & Integration

- **Zero new raster textures:** Classroom C02 uses solid PBR `meshStandardMaterial` colors exclusively (`0` bytes added under `public/textures/`), eliminating any reload blackout risk under `frameloop="demand"`.
- **Module boundaries:**
  - Pure specs/validators: `src/lib/experience/renderer/{room/classroom-profile.ts,assets/classroom-layout.ts,assets/classroom-people.ts,assets/classroom-ambient.ts}`
  - R3F components: `src/components/experience/renderer/{room/classroom/classroom-shell.tsx,assets/classroom/classroom-station.tsx,assets/classroom/classroom-person.tsx}`
  - Shared `RoomShell` & `AnimatedRoomObjects` integrate `activeProfile === "classroom"` while returning `[]` for `college` so multi-row assemblies never collide with generic single-desk placeholders. `laboratory` retains its freestanding `whiteboard` and `lab-workstation` untouched.

## 6. Module 11 Handoff Anchors

- Stable profile / chapter / room IDs: `classroom-c02`, `college`, `classroom`
- Stable group names: `classroom-c02-normalized`, `classroom-far-wall`, `classroom-teaching-wall`, `classroom-lectern`, `classroom-ceiling-fixtures`, `classroom-projector`, `classroom-stations`, `college-station-<R1..R4>-<L|C|R>`, `college-slot-<station>-<a|b>`, `college-lecturer`
- Canonical `src/data/objects.ts` (`classroom-desk`, `whiteboard`) and `src/data/rooms.ts` remain untouched for Module 11 raycasting/hotspot binding.
