# 3D Model Provenance & License Register

## Summary

- **External GLB models currently shipped in `public/models/`:** `0`
- **Original procedural architectural pilot models:** `7` (`bed`, `nightstand`, `classroom-desk`, `whiteboard`, `lab-workstation`, `training-bench`, `weights`)
- **Offline conversion toolchain:** Blender is **not installed** in the local environment (`PATH`, `Program Files`, `Program Files (x86)` checked). Per Module 08 policy, no third-party converters or unverified community re-hosted archives were installed or downloaded.

## Candidate Evaluation Log (2026-12-20)

| Candidate | Official Source | License Observed | Native Format | Disposition | Reason |
|---|---|---|---|---|---|
| Quaternius Ultimate Furniture Pack | https://quaternius.com/packs/ultimatefurniture.html | CC0-1.0 | FBX / OBJ / `.blend` | **Deferred (not downloaded)** | No local Blender installation available to convert/normalize FBX/OBJ/`.blend` to embedded single-file GLB. |
| Quaternius Furniture Pack | https://quaternius.com/packs/furniture.html | CC0-1.0 | FBX / OBJ / `.blend` | **Deferred (not downloaded)** | Same offline conversion constraint (no Blender). |
| Kenney Furniture Kit | https://kenney.nl/assets/furniture-kit | CC0-1.0 | FBX / OBJ / glTF | **Deferred (not downloaded)** | Avoided unverified third-party Itch.io repackagings; official pack requires offline normalization to single-file GLB. |
| Poly Haven Furniture Models | https://polyhaven.com/models | CC0-1.0 | `.blend` / glTF + separate textures | **Deferred (not downloaded)** | High-poly / multi-texture photorealistic assets exceed Module 08 pilot budgets (`<= 500 KiB` target / `<= 1 MiB` ceiling) without offline Blender decimation & packing. |

## Original Procedural Pilot Models

All pilot furniture/equipment meshes are authored locally from `PILOT_PROCEDURAL_SPECS` in `src/lib/experience/renderer/assets/procedural-layout.ts` and rendered via `src/components/experience/renderer/assets/asset-fallback.tsx` using Three.js primitive geometries and the project's warm matte architectural material palette. No third-party geometry, textures, or trademarks are included.

| ObjectId | Mount | Facing | Exact W × H × D (m) | Local Source | Visual Review |
|---|---|---|---|---|---|
| `bed` | floor (`Y = 0`) | `+z` | `0.95 × 0.65 × 2.00` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |
| `nightstand` | floor (`Y = 0`) | `+z` | `0.46 × 0.52 × 0.43` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |
| `classroom-desk` | floor (`Y = 0`) | `-z` | `1.15 × 0.75 × 0.92` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |
| `whiteboard` | floor (`Y = 0`) | `+z` | `1.50 × 1.90 × 0.40` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |
| `lab-workstation` | floor (`Y = 0`) | `+z` | `1.30 × 1.18 × 0.68` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |
| `training-bench` | floor (`Y = 0`) | `+z` | `1.15 × 0.46 × 0.36` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |
| `weights` | floor (`Y = 0`) | `+z` | `0.66 × 0.15 × 0.15` | `procedural-layout.ts` / `asset-fallback.tsx` | Pending browser check |

## Reference Room B01 Original Bedroom Assets & Derived Textures

Authored locally from `BEDROOM_COMPOSITE_SPECS` / `src/components/experience/renderer/assets/bedroom/*` and `src/components/experience/renderer/room/bedroom/*`. No raw reference photos, identifiable portraits, mirror reflections, or third-party brand logos are shipped.

### Original Synthetic Textures (`scripts/generate-bedroom-textures.py`)

| File | Bytes | SHA-256 | License |
|---|---:|---|---|
| `public/textures/bedroom/rose-bedding.png` | `25488` | `62A588E69CA1D629F3F15D2688C796FCB0651DA0250DB6B0DA8411B3D2B79530` | Original project asset |
| `public/textures/bedroom/blanket-weave.png` | `5440` | `DD7989CB9DD40013A21B75E05A3E8AD2B849111DDA4288D0CD116E9CB91F954A` | Original project asset |
| `public/textures/bedroom/ivory-tile.png` | `14339` | `BA27F8F39FC06B34475AB60025431DE5950D00B9D4F1B564013F0AF03138DC86` | Original project asset |
| `public/textures/bedroom/clock-face.png` | `4535` | `32149C4C2681B3073BBA82F711494BE52196B0EC4EACEC6096F0CC12E7BE458E` | Original project asset |
| `public/textures/bedroom/chest-cloth.png` | `1138` | `C96C0E00B120499D698B25AD1046670255827DCF01B68C16D810578CA3100DAF` | Original project asset |

## Reference Environment C01 Original Commute Assets & Derived Textures

Authored locally in `src/components/experience/renderer/{room,assets}/commute/*` and `src/lib/experience/renderer/{room,assets}/commute-*`. Zero raw photos, map screenshots, pickup coordinates, brand logos, or copyrighted assets shipped.

### Original Synthetic Textures (`scripts/generate-commute-textures.py`)

| File | Bytes | SHA-256 | License |
|---|---:|---|---|
| `public/textures/commute/diamond-quilt.png` | `1467` | `FEF0433DC1654313B78425460F3B9A90BFC6ADA3A6A647E75AC4E6F675F873B6` | Original project asset |
| `public/textures/commute/golden-sky.png` | `3420` | `CE76C753A4655417D6B7BCC7C9B775308766116114AB38E2F6B60798BEC5C276` | Original project asset |
| `public/textures/commute/glyph-zzz.png` | `453` | `4E571E7B93D6B037AF9C50FAF0DFF22F8DBAD9A1B4BD42E2BD69DF500AB9B83C` | Original project asset |
| `public/textures/commute/glyph-haha.png` | `767` | `EBBC75EBA215FF1B9C02AAF2416A5FB1A735CFA9CBD4B72F06DBC4AD129EDA66` | Original project asset |
| `public/textures/commute/glyph-note.png` | `449` | `79B8FB045DFE9309936E16C465986B5BCB3E195FBD8601B24EED83960BBFBF75` | Original project asset |
