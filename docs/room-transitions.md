# SP/24 Room Transformation & Object Lifecycle Engine

## Architecture

The Module 09 lifecycle layer turns SP/24 into a deterministic, interruptible architectural exhibit while keeping domain semantics, asset geometry, and room architecture strictly decoupled:

- **Authority separation:** `TimeController` remains the single source of truth for selected minute, active `chapterId`, content panels, and `chapterRevision`. The renderer owns **only** visual continuity (`presented` membership and sampled transforms).
- **Pure engine (`src/lib/experience/renderer/transition/`):** Zero React, DOM, WebGL, Three.js, timer, or global clock imports. Fully deterministic for injected `nowMs`.
- **Stable R3F adapter (`src/components/experience/renderer/transition/`):** One attempt-local `AnimatedRoomObjects` coordinator inside `RoomShell`'s `<group name="room-dynamic-objects">`. Object wrappers key on canonical `ObjectId`, independent of chapter ID and shared GLB cache keys.
- **Asset independence:** Lifecycle tracks operate exclusively on normalized outer wrapper transforms (`position`, `rotation`, `scale`, `visible`). Replacing temporary generic procedural models with normalized photo-reference GLB assets requires zero changes to transition logic or controller contracts.

## Default Timing & Motion Recipes (`DEFAULT_TRANSITION_POLICY`)

| Recipe | Duration | Easing | Behavior |
|---|---|---|---|
| Exit (`exiting`) | `180 ms` | `easeInCubic` | Retracts uniformly from current pose toward `0.04 ×` base scale at anchor; marks invisible and removes once at terminal. |
| Enter (`entering`) | `260 ms` | `easeOutCubic` | Staged invisible at `0.04 ×` canonical scale until `startMs` (delayed `180 ms` when existing items exit); expands grounded at anchor to exact canonical pose. |
| Shared safe move (`moving` / `direct`) | `320 ms` | `smoothstep` | Position lerp, positive scale lerp, shortest-path Euler XYZ axis interpolation (`wrapAngleDelta`). |
| Two-phase reposition (`moving` / `two-phase-reposition`) | `440 ms` | `easeInCubic` → `easeOutCubic` | Used conservatively when rotation or scale changes during translation or swept bounds fail validation: retracts at origin, hides at handoff (`splitRatio = 180 / 440`), expands at destination. |
| Stagger | `0 ms` (hard cap `<= 40 ms`) | — | Default synchronized exhibit swap. |

All curves clamp to `[0, 1]` with exact `0` and `1` endpoints. Floor-mounted objects preserve `Y = 0` bottom-center anchor contact; wall-mounted objects anchor at center-rear (`minZ = 0`).

## Interruption, Accessibility & Demand Mode

- **Latest-intent replacement:** Every new `chapterRevision` samples active tracks at exact `performance.now()`, drops completed exits and never-visible obsolete delayed entries, preserves visible keys at their current sampled pose, and replaces superseded plans. Stale or duplicate revisions are ignored.
- **Same-chapter scrub:** Changes clock/progress only; `chapterRevision` does not increment and objects do not restart.
- **Reduced motion (`prefers-reduced-motion: reduce`):** Dynamic `matchMedia` listener snaps active transitions immediately to latest canonical poses. Re-enabling motion never replays previously settled chapters.
- **Hidden tab (`visibilitychange`):** Settles active transitions and stops invalidation; chapter changes while hidden jump straight to the latest target with no catch-up backlog.
- **Demand-mode R3F driver:** Single `useFrame` callback invalidates only while `lifecycle.isActive()`; zero per-frame React state updates; zero idle frame loop.
- **Single transform ownership:** `ObjectAssetVisual` renders only normalized model/fallback geometry; `AnimatedObjectInstance` applies animated pose imperatively via `THREE.Group` ref.

## Known Limitations & Module 10 Handoff

- **No external GLBs yet:** `RENDERER_MODEL_CATALOG` is empty; all `7` pilot models (`bed`, `nightstand`, `classroom-desk`, `whiteboard`, `lab-workstation`, `training-bench`, `weights`) are temporary generic procedural representations.
- **Whiteboard anchor caveat:** Canonical `classroom` (`[0, 0.9, -1.2]`) and `laboratory` (`[0.2, 0.9, -1.2]`) placements sit `0.80 m` forward of the rear wall (`z = -2.0`). The lifecycle preserves canonical coordinates honestly without clipping or moving them into the window.
- **Pending objects (10):** `transit-bench`, `headphones`, `bookshelf`, `reading-desk`, `camera`, `photo-display`, `office-desk`, `developer-monitors`, `notebook`, `instrument` resolve as unavailable and yield an empty ambient room cleanly.
