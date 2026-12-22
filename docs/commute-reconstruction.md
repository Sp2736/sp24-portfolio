# Reference Environment C01 — COMMUTE / The College Bus

> **Status:** Representative 4-row Indian coach-bus cutaway segment on the persistent SP/24 plinth (`16` seats, `13` anonymous stylized passengers, `3` empty seats, silent ambient cues, bounded golden-hour roadside vista). Not a measured vehicle plan or depiction of real classmates.

## Privacy & Provenance Decisions

- Raw reference images (`C1`, `C2`, `C3`) are **not** stored in `public/` or Git.
- No proprietary map tiles, exact pickup address, geolocation, vehicle plate, operator name, or brand logos are included.
- Broad narrative summary in `music-playlists-pending`: **Vadodara → CHARUSAT** (`~72 km · ~1h 34m`, labelled as a reference journey snapshot, not live travel time).
- All 5 derived textures (`6,556 B` / `6.4 KiB` total) are 100% original synthetic PNGs generated deterministically by `scripts/generate-commute-textures.py`.

## Cabin Layout & Dimensions (`COMMUTE_PROFILE_SPEC`)

- **Exterior cutaway:** `5.00 m (X, +X forward) × 2.48 m (Z) × 2.55 m (Y)`, deck top `Y = 0`.
- **Far-side wall (`Z = -1.24`):** 4 real tall window apertures (`Y: 0.93 → 1.96`), dark frames/pillars, sloping sills, pleated gold curtains, cream overhead luggage rack (`Y: 2.04 → 2.16`) with dark recess and console.
- **Near-side cutaway (`Z = +1.24`):** low sill (`Y: 0 → 0.36`) keeping all near-side seats/passengers visible.
- **Rear bulkhead (`X = -2.50`):** lower/header framing + wide yellow-gold pleated rear curtain.
- **Seat grid:** 4 rows (`R1=+1.50`, `R2=+0.50`, `R3=-0.50`, `R4=-1.50`) × 4 columns (`LW=-0.92`, `LA=-0.46`, `RA=+0.46`, `RW=+0.92`); seat envelope `0.43 × 1.38 × 0.63 m`, central aisle clear width **`0.49 m`**.

## Deterministic Passenger Population (`COMMUTE_PASSENGERS`)

| Row | LW (far window) | LA (far aisle) | RA (near aisle) | RW (near window) |
|---|---|---|---|---|
| **R1** (front) | Sleeping (`zzz`) | Music (`note`, headphones) | **Kneeling back (Group A)** | Empty |
| **R2** | Reading (open book) | **Kneeling back (Group B)** | Talking (Group A) | Talking (Group A) |
| **R3** | Talking (Group B) | Talking (Group B) | Sleeping (`zzz`) | Music (`note`, headphones) |
| **R4** (rear) | Empty | Reading (open book) | Sleeping (`zzz`) | Empty |

- Totals: **`3` sleepers**, **`2` music listeners**, **`2` readers**, **`6` conversation participants** (`2` backwards-kneeling on own cushion facing the exact occupied rearward adjacent row).
- Silent cues: `Z/Z/Z` (`5.6 s` cycle), `HA HA` group-level (`5.0 s` cycle, 1 per group), paired `♪` notes (`6.2 s` cycle). Zero audio!

## Single Frame Driver & Profile Handoff

- `AnimatedRoomObjects` owns the single `useFrame` demand-invalidation loop: continuous invalidation runs **strictly** when `activeProfile === "commute"`, document is visible, and `prefers-reduced-motion` is off.
- Stops immediately on chapter exit, tab hide, 2D static toggle, or reduced motion.
- `PROFILE_DIMENSIONS` + `interpolateDeckDimensions` provide pure smooth deck-silhouette transition math (`bedroom` `3.45×3.65` → `commute` `5.00×2.48` → `standard` `5.20×4.00`).

## Derived Original Textures (`public/textures/commute/`)

| File | Bytes | SHA-256 |
|---|---:|---|
| `diamond-quilt.png` | `1,467` | `FEF0433DC1654313B78425460F3B9A90BFC6ADA3A6A647E75AC4E6F675F873B6` |
| `golden-sky.png` | `3,420` | `CE76C753A4655417D6B7BCC7C9B775308766116114AB38E2F6B60798BEC5C276` |
| `glyph-zzz.png` | `453` | `4E571E7B93D6B037AF9C50FAF0DFF22F8DBAD9A1B4BD42E2BD69DF500AB9B83C` |
| `glyph-haha.png` | `767` | `EBBC75EBA215FF1B9C02AAF2416A5FB1A735CFA9CBD4B72F06DBC4AD129EDA66` |
| `glyph-note.png` | `449` | `79B8FB045DFE9309936E16C465986B5BCB3E195FBD8601B24EED83960BBFBF75` |
