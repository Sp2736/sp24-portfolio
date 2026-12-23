# Reference Environment C05 — LIBRARY / Reading, Learning and Collaboration

**Status:** Local implementation complete; live browser visual verification `NOT VERIFIED` (`DevToolsActivePort` unavailable in automation environment).  
**Brief:** `module-work/room-library.md`  
**Chapter / Room:** `library` → `reading-room` (`src/data/` unchanged)

---

## 1. Reference Authority & Hybrid Design Disclosure

- **Primary architecture (`L1`, `media_1798046506391_148a81ef.jpg`):** Bright institutional room with smooth pale floor (`#CBCBC0`), warm ivory plaster walls (`#E0DED4`), **three muted teal-grey painted steel open book racks** (`#648786`) with vertical end-frame bars and blank end label plates, colorful muted book rows, **three tall dark-framed gridded windows** with frosted lower panes, white ceiling fans & linear tube lamps.
- **Secondary mood / behavior (`L2`–`L4`):** Standing readers browsing/inspecting/reading (`L2`), dense varied book packing (`L3`), quiet collaboration mood (`L4` — Tinkering Lab exhibition banners, dark floor, and wall decals **excluded** from the library model).
- **Owner-requested hybrid addition:** One genuinely **circular four-seat group-study table** with **four seated anonymous students**, **four open powered-on laptops**, and **four head-worn over-ear headphones**. Disclosed explicitly as an owner-directed design addition rather than an observed fixture of `L1`.
- **Privacy:** Zero raw reference photos, institutional logos/captions, copied book covers/titles, real student faces, or fabricated reading lists shipped.

## 2. Dimensions, Normalization & Layout

- **Local dimensions:** `8.80 m (X) × 6.80 m (Z) × 3.20 m (Y)`, wall thickness `0.16 m`, interior clear `X: [-4.24, +4.24]`, `Z: [-3.24, +3.24]`, floor top strictly at `Y = 0`.
- **Single uniform isotropic scale:** Root `<group name="library-c05-normalized" scale={[0.56, 0.56, 0.56]}>` → external hull **`4.928 × 3.808 × 1.792 m`**, centered cleanly inside the shared `5.20 × 4.00 × 2.75 m` plinth.
- **Book racks (parallel to `X`, `1.34 m` clear aisles):**
  - `Stack A`: `3.10 × 0.56 × 2.06 m`, `5` tiers, `Z = -2.35`
  - `Stack B`: `3.10 × 0.56 × 2.06 m`, `5` tiers, `Z = -0.45`
  - `Stack C` (shorter cutaway): `2.60 × 0.56 × 1.53 m`, `4` tiers, `Z = +1.45` (keeps browsing readers visible!)
- **Round group-study zone:** Table centered at `[1.95, 0, 0.65]`, radius `0.82 m`, warm wood top `Y = 0.75`, dark central pedestal (`r = 0.38 m`); 4 beige study chairs (`r = 1.15 m`, angles `225° / 315° / 45° / 135°`) facing strictly inward toward center; 4 open laptops (`r = 0.52 m`) facing own seat owner; 4 fitted over-ear headphones attached to head groups.
- **Standing readers (`P1..P4`):** Grounded strictly at `Y = 0` facing Stacks A (`P1`/`P2`), B (`P3`), and C (`P4`).

## 3. Books, Single-Owner Selection Cycle & Ambient Motion

- **Deterministic instanced book packing (`library-books.ts`):** Generates hundreds of original muted-color volumes across all 3 racks × 2 bays × 2 faces × all tiers rendered in **1 `InstancedMesh` per rack** (`3` draw calls total).
- **Two explicitly reserved volumes (zero duplicates!):**
  - `lib-pick-a`: Stack A `+Z` face, tier `Y = 1.26`, `X = -2.75` — excluded from static batch and driven by **`sampleBookPickState`** (`14 s` deterministic cycle: `shelf-idle → reaching → straight +Z extraction (rotX = 0) → to-hold → inspection → align → straight -Z insertion (rotX = 0) → return-hand → shelf-idle`).
  - `lib-reader-open`: Stack B `+Z` face, tier `Y = 1.26`, `X = -2.42` — source slot intentionally **vacant** while `P3` holds the open book.
- **Single demand-mode ambient gate:** `AnimatedRoomObjects` enables invalidation only when `isLibraryAmbientActive` (`profile === "library" && documentVisible && !reducedMotion`). Drives `lib-pick-a` + `P1` reach + 2 pale ceiling fans (`0.42 rev/s`). Reduced motion returns `lib-pick-a` strictly to exact rest (`slotVacant = false`) while keeping all 4 laptops ON and headphones worn.

## 4. Textures & Module 11 Handoff Anchors

- **Zero external raster textures / zero GLBs:** Solid PBR + instanced book colors + layered geometry (`0` bytes added under `public/`), eliminating reload blackouts under `frameloop="demand"`.
- **Canonical IDs (untouched in `src/data/`):** chapter `library`, room `reading-room`, profile `library-c05`, objects `bookshelf` & `reading-desk`.
- **Stable scene group anchors:** `library-c05-normalized`, `library-rack-<A|B|C>`, `library-books-<A|B|C>`, `lib-pick-a`, `lib-reader-open`, `library-study-group`, `library-round-table`, `library-seat-<C1..C4>`, `library-laptop-<C1..C4>`, `library-headphones-<C1..C4>`, `library-standing-readers`, `library-p1..library-p4`, `library-c1..library-c4`.
