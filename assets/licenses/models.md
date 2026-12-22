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

All pilot furniture/equipment meshes are authored locally in `src/components/experience/renderer/assets/asset-fallback.tsx` using Three.js primitive geometries and the project's warm matte architectural material palette. No third-party geometry, textures, or trademarks are included.

| ObjectId | Mount | Facing | Target W × H × D (m) | Local Source | Visual Review |
|---|---|---|---|---|---|
| `bed` | floor (`Y = 0`) | `+z` | `0.95 × 0.65 × 2.00` | `asset-fallback.tsx` | Pending browser check |
| `nightstand` | floor (`Y = 0`) | `+z` | `0.46 × 0.52 × 0.42` | `asset-fallback.tsx` | Pending browser check |
| `classroom-desk` | floor (`Y = 0`) | `+z` | `1.15 × 0.75 × 0.60` | `asset-fallback.tsx` | Pending browser check |
| `whiteboard` | wall (`-Z`) | `+z` | `1.50 × 0.95 × 0.05` | `asset-fallback.tsx` | Pending browser check |
| `lab-workstation` | floor (`Y = 0`) | `+z` | `1.30 × 1.18 × 0.68` | `asset-fallback.tsx` | Pending browser check |
| `training-bench` | floor (`Y = 0`) | `+z` | `1.15 × 0.46 × 0.38` | `asset-fallback.tsx` | Pending browser check |
| `weights` | floor (`Y = 0`) | `+z` | `0.76 × 0.16 × 0.36` | `asset-fallback.tsx` | Pending browser check |
