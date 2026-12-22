<div align="center">

<img src="assets/readme/sp24-day.svg" alt="SP24 concept animation: one isometric room changes from a bedroom to a classroom to a gym as the timeline advances." width="100%" />

<br/>

[![Next.js](https://img.shields.io/badge/framework-Next.js%2016-black?style=flat-square)](#planned-vs-installed-stack)
[![React](https://img.shields.io/badge/ui-React%2019-149eca?style=flat-square)](#planned-vs-installed-stack)
[![TypeScript](https://img.shields.io/badge/language-TypeScript%205.9-3178c6?style=flat-square)](#domain-model)
[![Tailwind](https://img.shields.io/badge/styles-Tailwind%20v4-38bdf8?style=flat-square)](#design-system)
[![Tests](https://img.shields.io/badge/domain%20tests-37%20passing-3e624a?style=flat-square)](#testing)
[![Status](https://img.shields.io/badge/status-foundation%20%2B%20calibration%203D%20ready-b69c7d?style=flat-square)](#roadmap)

**An interactive 3D portfolio told through a day in the life of Swayam Patel.**

[Experience](#the-experience) · [Chapters](#a-day-in-chapters) · [Architecture](#architecture-at-a-glance) · [Getting started](#getting-started) · [Roadmap](#roadmap) · [Professional portfolio](https://swayam-patel-v1.vercel.app/)

</div>

---

> **Project status:** the foundation, time controller, and WebGL calibration renderer are built and verified locally. The repository contains a running Next.js app with a typed domain model, validated content registries, an instance-scoped `TimeController` with scrubber and stage-wheel navigation, a persistent orthographic React Three Fiber calibration canvas with 2D SVG fallback, and 37 passing unit tests. The **finished architectural rooms and furniture are not implemented yet**. There is no public demo yet.

## What is SP24?

SP24 is a portfolio organized around **one fixed-view architectural miniature that changes as you move through a day**. The bedroom becomes a classroom, the classroom becomes a gym, and the room eventually turns into a late-night coding studio. Objects, lighting, and materials change with each chapter, while a panel beside the model holds the actual work: project case studies, coding practice, reading notes, writing, music, and photography.

The professional side of my work already has a home. This project is for everything around it.

1. **One persistent room.** The shell stays put. Furniture enters, exits, or changes position.
2. **One shared state.** The scene and the content panel read the same selection, so they cannot disagree.
3. **One registry.** Chapters, rooms, objects, content, assets, soundtracks, and interactions are plain typed data, cross-checked by a validator before anything renders.
4. **Readable without 3D.** Keyboard navigation, reduced motion, and no-WebGL access are design requirements, not afterthoughts.

<div align="center">
<img src="assets/readme/sp24-chapters.svg" alt="Timeline of eleven chapters from 06:00 to 03:00 with lighting bands for morning, daylight, evening, and night." width="100%" />
<sub>All three illustrations are plain SVG with CSS animation. They render natively on GitHub and pause under <code>prefers-reduced-motion</code>.</sub>
</div>

---

## Table of Contents

- [Why This Exists](#why-this-exists)
- [The Experience](#the-experience)
- [A Day in Chapters](#a-day-in-chapters)
- [Architecture at a Glance](#architecture-at-a-glance)
- [Domain Model](#domain-model)
- [The Time Model](#the-time-model)
- [Data Layer](#data-layer)
- [Validation](#validation)
- [Selectors](#selectors)
- [The Application Shell](#the-application-shell)
- [Design System](#design-system)
- [Accessibility and Performance](#accessibility-and-performance)
- [Assets, Content, and Licensing](#assets-content-and-licensing)
- [Planned vs Installed Stack](#planned-vs-installed-stack)
- [Getting Started](#getting-started)
- [Scripts Reference](#scripts-reference)
- [Testing](#testing)
- [Continuous Integration](#continuous-integration)
- [Project Layout](#project-layout)
- [Roadmap](#roadmap)
- [Known Limitations](#known-limitations)
- [License](#license)

---

## Why This Exists

My existing portfolio covers my professional work. This project gives the rest of the picture a place: what I build at college, what I practice after hours, and what I read, write, listen to, and photograph away from a screen.

Organizing it around a day puts each piece of work in context. Academic projects belong in the classroom or lab. LeetCode and GitHub belong at the late-night desk. A notebook can lead to a poem, and a camera can open a set of landscapes. The professional portfolio stays a direct link, so nobody has to navigate a 3D scene to find it.

## The Experience

| Element | Planned behavior |
| --- | --- |
| **The room** | One persistent scene and a fixed isometric camera. Furniture enters, exits, or changes position while the room shell stays in place. No free-roam controls. |
| **The timeline** | Scroll over the model to progress through the day, or jump with chapter controls. Scrolling the content panel reads the current chapter without moving time forward. |
| **The content panel** | Desktop starts with a roughly 58:42 split between the model and the content. The panel can expand from a chapter overview to an item detail or full reading view. On mobile, the room sits above the content, with dedicated chapter controls. |
| **Object-to-content links** | Selecting a scene object opens its matching entry. Selecting or focusing the matching entry highlights the object. A bookshelf leads to the reading collection; a workstation leads to project case studies. |
| **Sound** | Original chapter tracks are opt-in and can crossfade as the room changes. Portfolio music and Spotify collections are separate from the soundtrack; starting a track should pause or lower the soundtrack. |

## A Day in Chapters

The day runs from **06:00 to 03:00 the next morning** (1,260 minutes). Chapter times, rooms, and presentation kinds below are read straight from `src/data/chapters.ts` and `src/data/rooms.ts`. Content entries marked *pending* are registered placeholders waiting for real material.

| # | Time | Chapter | Room | Lighting | Presentation | What you can explore |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 06:00 | Morning | Bedroom | Morning | Editorial | Introduction, interests, and current focus |
| 2 | 07:00 | Commute | Transit-inspired interior | Morning | Music | Spotify playlists and listening notes |
| 3 | 09:00 | College | Classroom | Day | Academic | Education and academic milestones |
| 4 | 11:00 | Laboratory | Computer lab | Day | Project lab | Academic projects, research, and hackathon case studies |
| 5 | 16:00 | Library | Reading room | Day | Reading | Books, notes, courses, and certifications |
| 6 | 18:00 | Memories | Photography studio | Evening | Gallery | Selected landscapes and travel stories |
| 7 | 19:00 | Training | Gym | Evening | Training | Training routine and workout music |
| 8 | 22:00 | Professional | Office workspace | Night | Career | A short experience overview and a link to the professional portfolio |
| 9 | 23:00 | Engineering | Developer studio | Night | Engineering | GitHub activity, LeetCode practice, and engineering experiments |
| 10 | 02:00 | Creative | Writing studio | Night | Journal | Poems, songs, and reflections |
| 11 | 03:00 | Closing | Bedroom at night | Night | Closing | Contact links and what I am working toward |

Times are planned, not a live schedule. Exact ordering can change as the scenes and content are built.

## Architecture at a Glance

![Experience architecture: the timeline and chapter configuration feed shared state, which coordinates the room, content panel, and audio. A content registry feeds the panel, and selections write back to the same state.](assets/readme/sp24-architecture.svg)

- **Chapter configuration** defines each chapter's time marker, room, content references, soundtrack, accent token, and presentation kind.
- **Shared experience state** coordinates the active chapter, extended minute, progress, and navigation direction through the dependency-free `TimeController` (`src/lib/experience/controller/`). The scene and the panel subscribe to the same snapshot instead of tracking chapter state independently.
- **Scene and content** share stable IDs, so an object points to the same entry that the keyboard-accessible panel presents.
- **Content sources** start with curated local TypeScript data. GitHub and LeetCode can use dated snapshots until a reliable integration exists. Missing stats stay omitted rather than being replaced with sample numbers.

## Domain Model

Everything the experience knows is described by one `ExperienceRegistry` (`src/domain/experience.ts`). The domain layer is **pure TypeScript with no React or Three.js imports**, so it can be tested in plain Node.

| Entity | File | Purpose |
| --- | --- | --- |
| `Identity` | `identity.ts` | Display name, introduction, and external links |
| `Chapter` | `chapter.ts` | Time marker, room, content IDs, soundtrack, accent token, presentation kind |
| `Room` | `room.ts` | Lighting preset, material preset, and object placements with enter/exit transitions |
| `SceneObject` | `object.ts` | A furniture, equipment, decor, or fixture item, procedural or model-based |
| `ContentEntry` | `content.ts` | A discriminated union of 16 content kinds |
| `Asset` | `asset.ts` | Model, texture, image, or audio file with license and fallback strategy |
| `Soundtrack` | `audio.ts` | A chapter track with availability, loop flag, and mood |
| `Interaction` | `interaction.ts` | Links one object in one chapter to the content entries it opens |
| `TimelineBounds` | `time.ts` | Start and end minute of the whole day |

**Content kinds:** `profile`, `education`, `project`, `research`, `achievement`, `experience`, `repository`, `metric`, `book`, `certification`, `photograph`, `playlist`, `composition`, `writing`, `fitness`, `external-link`.

**Availability** is explicit on content, assets, and soundtracks: `available`, `pending`, or `unavailable`. Anything not ready is marked, never faked.

**Object transitions.** A placement declares how an object arrives (`rise`, `slide`, `fold`, `assemble`, `fade`) and leaves (`sink`, `slide`, `fold`, `disassemble`, `fade`), which is what the concept animation above is previewing.

## The Time Model

The timeline uses **extended minutes**: minutes since midnight of day one, so the day can run past midnight without wrapping.

| Concept | Value |
| --- | --- |
| Start | `360` (06:00) |
| End | `1620` (03:00 the next day) |
| Span | 1,260 minutes |
| Chapter start | An integer extended minute, strictly increasing |

`src/lib/experience/time-utils.ts` provides the pure helpers: `toMinuteOfDay`, `formatClock`, `clampExperienceMinute`, `minuteToProgress`, `progressToMinute`, `getChapterAtMinute`, `getChapterRange`, and `getAdjacentChapter`. They throw `RangeError` on non-finite or non-integer input and on invalid bounds, rather than silently clamping bad data.

## Data Layer

All data lives in `src/data/` as typed constants, and `src/data/index.ts` assembles them into the single `experienceRegistry` the app reads.

| Registry | File | Count |
| --- | --- | --- |
| Chapters | `chapters.ts` | 11 |
| Rooms | `rooms.ts` | 11 |
| Scene objects | `objects.ts` | 17 |
| Interactions | `interactions.ts` | 12 |
| Soundtracks | `audio.ts` | 11 |
| Assets | `assets.ts` | 12 |
| Content | `content/*.ts` | One file per area: personal, education, projects, research, achievements, professional, engineering, reading, photography, music, fitness, creative |

Content that is not ready yet is registered as a **pending entry** (for example `projects-pending`) so chapter wiring, validation, and layouts can be built and tested before the real case studies, photographs, and tracks exist.

## Validation

`validateExperienceRegistry` (`src/lib/experience/validation.ts`) returns a list of `ValidationIssue` objects with a `code`, a `severity` (`error` or `warning`), and a path. `assertValidExperienceRegistry` throws if any error is present. The checks fall into five groups:

| Group | Examples |
| --- | --- |
| Identity and format | `INVALID_ID_FORMAT`, `DUPLICATE_ID`, `IDENTITY_EMPTY_NAME`, `LINK_INVALID_HREF` |
| Timeline | `INVALID_TIMELINE_BOUNDS`, `CHAPTER_UNORDERED`, `CHAPTER_FIRST_MISMATCH`, `CHAPTER_PAST_END`, `MISSING_CANONICAL_CHAPTER` |
| References | `MISSING_ROOM_REF`, `MISSING_OBJECT_REF`, `MISSING_CONTENT_REF`, `MISSING_ASSET_REF`, `MISSING_SOUNDTRACK_REF`, `DUPLICATE_ROOM_PLACEMENT` |
| Interactions | `INTERACTION_OBJECT_NOT_IN_ROOM`, `INTERACTION_CONTENT_NOT_IN_CHAPTER`, `DUPLICATE_CHAPTER_OBJECT_INTERACTION` |
| Content and assets | `CONTENT_MISSING_PAYLOAD`, `METRIC_MISSING_SOURCE`, `METRIC_INVALID_DATE`, `ASSET_MISSING_LICENSE`, `MODEL_MISSING_ASSET`, `WRONG_ASSET_KIND`, `PENDING_ASSET_HAS_PATH` |

Two rules are worth calling out because they enforce the project's honesty policy: a **metric must carry a source and a valid date**, and an **asset marked available must carry a license**.

## Selectors

`src/lib/experience/selectors.ts` builds a `RegistryIndex` once and exposes lookups that the UI and the future scene both use: `getChapterById`, `getRoomById`, `getObjectById`, `getContentById`, `getAssetById`, `getSoundtrackById`, `getInteractionById`, `getContentForChapter`, `getPlacementsForChapter`, `getSoundtrackForChapter`, `getInteractionsForObjectInChapter`, and `getObjectsForContentInChapter`. The last two are the object-to-content link in both directions.

## The Application Shell

`ExperienceShell` (`src/components/experience/`) is a registry-driven, responsive layout: header, room stage, chapter navigation, and chapter panel.

| Component | Role |
| --- | --- |
| `ExperienceHeader` | Identity and the link to the professional portfolio |
| `RoomStage` | Labeled stage with a chapter index, room title, wheel navigation hint, and the persistent renderer slot (`data-renderer-slot="room-stage"`) |
| `RendererHost` + `SceneCanvas` | Lazy client-only orthographic React Three Fiber canvas (`frameloop="demand"`), calibration scene, error boundary, and 2D fallback toggle |
| `RoomPlaceholder` | Static architectural SVG schematic used as SSR HTML and 2D fallback |
| `ChapterNavigation` + `TimelineScrubber` | Continuous minute range slider, previous/next buttons, and direct chapter jumps |
| `ChapterPanel` + `ContentSummary` | The chapter's content, resolved through selectors |

The stage already exposes the exact boundary where the persistent canvas will mount, so the 3D work does not need to reshape the layout.

## Design System

The visual direction is a restrained exhibition model: warm neutral materials, precise silhouettes, soft shadows, and a fixed view. Tokens live in `src/styles/tokens.css` and primitives in `src/styles/primitives.css`.

| Group | Tokens |
| --- | --- |
| Surfaces | `--color-canvas`, `--color-surface`, `--color-surface-raised`, `--color-structure` |
| Ink and accent | `--color-ink`, `--color-ink-muted`, `--color-accent`, `--color-accent-ink`, `--color-focus` |
| Status | `--color-danger`, `--color-success`, `--color-warning` |
| Chapter accents | `--color-chapter-morning`, `-college`, `-laboratory`, `-library`, `-travel`, `-gym`, `-midnight`, `-writing` |
| Spacing and radius | `--space-1` to `--space-24`, `--radius-detail` (2px) to `--radius-panel` (8px) |
| Depth | `--shadow-flat`, `--shadow-raised`, `--shadow-recessed` |
| Type | `--font-sans`, `--font-mono`, `--font-serif`, fluid `--text-display` to `--text-annotation` |
| Motion | `--duration-feedback` 120ms, `--duration-control` 220ms, `--duration-panel` 360ms, `--duration-room` 600ms, `--ease-architectural` |

UI primitives in `src/components/ui/`: `Badge`, `Button`, `Metric`, `SectionHeading`, `Surface`. A `design-preview` component renders them together for visual review. Raised surfaces are reserved for controls and selected states; content itself uses readable editorial layouts.

## Accessibility and Performance

- **Readable without 3D.** Chapter navigation and content stay usable with a keyboard, with reduced motion, and without WebGL. Text and control states never depend on shadows or hover alone.
- **Reduced motion.** Decorative animation, including the SVGs in this README, is disabled under `prefers-reduced-motion`.
- **One renderer.** Keep the canvas mounted during chapter changes, reuse common assets, and preload the next chapter where it helps.
- **Measure before claiming.** Test on integrated graphics and real mobile hardware before making any performance claim.

## Assets, Content, and Licensing

- Start with free-to-use models, record each source and license in the asset registry, and build custom assets only where nothing fits. The validator rejects an available asset without a license.
- Use only music and photographs cleared for publication. Spotify collections are linked, not embedded as soundtrack.
- GitHub and LeetCode numbers come from dated snapshots with a source. A stat without a source is omitted.

## Planned vs Installed Stack

| Layer | Installed now | Planned |
| --- | --- | --- |
| Application | Next.js 16.5, React 19.3, TypeScript 5.9 | Same |
| Styling | Tailwind CSS 4.3, CSS custom properties, CSS modules | Same |
| Quality | ESLint 9 (`--max-warnings=0`), `node:test` | Same |
| 3D rendering and assets | Three.js 0.187, React Three Fiber 9.8 (calibration canvas) | Drei, Blender, glTF/GLB assets |
| Timeline and state | Instance-scoped `TimeController` + `useSyncExternalStore` | GSAP (for room choreography) |
| Sound | None | Web Audio API |
| Content | Local TypeScript registries | Local MDX or JSON; no dedicated backend for the first milestone |

## Getting Started

**Requirements:** Node.js 20.9 or newer and npm (the repo pins `npm@11.19.1` in `packageManager`).

```bash
git clone https://github.com/Sp2736/sp24-portfolio.git
cd sp24-portfolio
npm ci
npm run dev
```

Open <http://localhost:3000>. Before opening a pull request or pushing, run the full check:

```bash
npm run lint && npm run typecheck && npm run test:domain && npm run build
```

> `AGENTS.md` carries a notice that this Next.js version has breaking changes from older releases. Read the guides in `node_modules/next/dist/docs/` before changing framework-level code.

## Scripts Reference

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint over the whole repo, failing on any warning |
| `npm run typecheck` | Generate Next.js route types, then `tsc --noEmit` |
| `npm run test:domain` | Compile with `tsconfig.test.json` into `.test-dist/` and run the `node:test` suites |

## Testing

37 tests across 9 suites cover the pure domain, time-controller, wheel-gesture, and renderer-fit/quality/lifecycle layers, with no browser or React required.

| Suite | Covers |
| --- | --- |
| `registry.test.ts` | The registry validates with zero errors, includes all 11 chapters, survives a JSON round-trip, and uses only defined accent tokens |
| `selectors.test.ts` | Lookups, chapter content, placements, and object-content links |
| `time.test.ts` | Clock formatting, progress conversion, chapter-at-minute, adjacency, and range edges |
| `validation.test.ts` | Each rule fires on bad input and stays quiet on good input |
| `time-controller.test.ts` | Snapshot stability, midnight wrapping, endpoint clamping, latest-intent revisions, and subscriptions |
| `wheel-gesture.test.ts` | `deltaMode` normalization, accumulation threshold, inertial suppression, idle reset, and reversal |
| `renderer-camera-fit.test.ts` | Orthographic frustum fitting across square, wide, portrait, and edge viewports |
| `renderer-quality.test.ts` | Conservative DPR clamping and invalid input handling |
| `renderer-lifecycle.test.ts` | Presentation status transitions, attempt gating, static fallback, and retry |

Component and end-to-end tests arrive with the 3D milestone.

## Continuous Integration

`.github/workflows/live-stats.yml` runs on every push to `main` or `master` (ignoring README-only commits to avoid loops) and on manual dispatch. It runs `scripts/live_stats.py`, which rewrites the auto-generated stats block at the bottom of this file from the GitHub API, then commits the result as `chore: update live stats`. Do not edit that block by hand.

## Project Layout

```text
sp24-portfolio/
├── assets/readme/            # Animated SVG illustrations used in this README
├── scripts/live_stats.py     # README stats generator
├── .github/workflows/        # live-stats workflow
├── src/
│   ├── app/                  # Next.js App Router entry (layout, page, globals)
│   ├── components/
│   │   ├── design-system/    # Visual preview of tokens and primitives
│   │   ├── experience/       # ExperienceShell, stage, scrubber, navigation, panel, renderer/
│   │   └── ui/               # Badge, Button, Metric, SectionHeading, Surface
│   ├── data/                 # Typed registries: chapters, rooms, objects, audio, assets
│   │   └── content/          # One module per content area
│   ├── domain/               # Pure types: no React, no Three.js
│   ├── lib/experience/       # Selectors, time utilities, validation, controller/, renderer/
│   └── styles/               # tokens.css and primitives.css
├── tests/domain/             # node:test suites
├── AGENTS.md                 # Notes for coding agents
└── package.json
```

## Roadmap

- [x] **Foundation:** Next.js 16, TypeScript, and Tailwind v4 scaffold with strict lint and typecheck gates.
- [x] **Design system:** Architectural tokens, UI primitives, and a preview.
- [x] **Domain contracts:** Typed registry, validation, selectors, time utilities, and tests.
- [x] **Responsive shell:** Registry-driven `ExperienceShell` with a renderer slot.
- [x] **Time controller:** Dependency-free `TimeController`, continuous range scrubber, and isolated stage-wheel navigation.
- [x] **Persistent 3D foundation:** Orthographic R3F calibration canvas, responsive camera fit, and 2D fallback/error boundary.
- [x] **Live stats CI:** Workflow and README markers.
- [ ] **First playable slice:** Build Bedroom → Classroom → Gym as one reversible sequence. Keep one canvas mounted, make direct chapter jumps land in the correct room state, and connect one object to a readable detail panel.
- [ ] **Content and sound:** Replace pending entries with real content, add chapter-specific layouts, original opt-in soundtracks, and the remaining rooms.
- [ ] **Release checks:** Verify keyboard and touch navigation, reduced motion, non-WebGL access, asset licensing, and performance on real devices before publishing a demo.

The next milestone is deliberately small: **one room, three configurations, one continuous transition sequence.**

## Known Limitations

- Only the neutral calibration scene is rendered; finished room geometry, furniture, and animations are not implemented yet.
- Most content entries are registered as `pending`.
- Live browser visual verification is still pending owner inspection.
- No component, accessibility, or end-to-end test suite yet.
- No live demo is deployed.

## License

No license file is included yet. Until one is added, all rights are reserved.

## 📊 Live Stats

<!--LIVE_STATS_START-->
<!-- auto-generated by live_stats.py — do not edit this block manually -->

### 📊 Live Stats &nbsp;·&nbsp; <sub>last updated 22 Dec 2026, 10:54 PM IST</sub>

| ⭐ Stars | 🍴 Forks | 👁 Watchers | 📋 Open Issues/PRs | 💾 Repo Size |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 403 KB |

**Languages**
`TypeScript` 92.4%  `CSS` 2.9%  `Python` 2.8%  `JavaScript` 1.9%

**Latest 10 commits**

| Commit | Message | Date |
|---|---|---|
| [`418bced`](https://github.com/Sp2736/sp24-portfolio/commit/418bced65dd7877d3394aebd22ccaed90f07c94b) | feat(renderer): wire C03 laboratory and C04 workspace profiles into Room | 2026-12-22 |
| [`5c0a70d`](https://github.com/Sp2736/sp24-portfolio/commit/5c0a70dcf6c71d22198af384e1c60a2404e60e3b) | feat(workspace): add Reference Environment C04 personal workspace for pr | 2026-12-22 |
| [`a2f017d`](https://github.com/Sp2736/sp24-portfolio/commit/a2f017df7a7d23230baf1292a2a83a516671014c) | feat(laboratory): add Reference Environment C03 computer laboratory (L1) | 2026-12-22 |
| [`404f538`](https://github.com/Sp2736/sp24-portfolio/commit/404f538495683edb5a311d8846520116958113aa) | chore: update live stats 2026-12-22 [skip ci] | 2026-12-22 |
| [`5dd7718`](https://github.com/Sp2736/sp24-portfolio/commit/5dd77182b8090f24eca89c3ba30fe13c29a4746b) | docs(assets): update license and provenance registry for original room t | 2026-12-22 |
| [`950a84e`](https://github.com/Sp2736/sp24-portfolio/commit/950a84efbb8fe2f19815b00f975d212bb741a83c) | feat(renderer): wire B01/C01/C02 profiles into RoomShell, exports, and t | 2026-12-22 |
| [`95efb8b`](https://github.com/Sp2736/sp24-portfolio/commit/95efb8bd2e6d00f38388783998d58f79933a0fef) | feat(classroom): add Reference Environment C02 college classroom cutaway | 2026-12-22 |
| [`9ad7aa1`](https://github.com/Sp2736/sp24-portfolio/commit/9ad7aa151a17ffd457f540ebd988e2805517f0c1) | feat(commute): add Reference Environment C01 college bus cabin, passenge | 2026-12-22 |
| [`96dece2`](https://github.com/Sp2736/sp24-portfolio/commit/96dece2f9cf8e2b09376ab0c97a43c1ba6df69c7) | feat(bedroom): add Reference Room B01 reconstruction, textures, and fold | 2026-12-22 |
| [`b8baef6`](https://github.com/Sp2736/sp24-portfolio/commit/b8baef65d35766822ace63f0d4701a050315b403) | fix(renderer): prevent reload texture blackouts and move canvas backgrou | 2026-12-22 |

<!--LIVE_STATS_END-->

---

Built by [Swayam Patel](https://github.com/Sp2736).
