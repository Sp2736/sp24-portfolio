# SP24 Portfolio

![SP24 concept animation: one architectural room changes from bedroom to classroom to gym as the timeline advances.](assets/readme/sp24-day.svg)

**An interactive 3D portfolio told through a day in the life of Swayam Patel.**

One fixed-view architectural miniature changes as you move through the day. The bedroom becomes a classroom, the classroom becomes a gym, and the room eventually becomes a late-night coding studio. The objects, lighting, and materials change with each chapter. A panel beside the model holds the actual work: project case studies, coding practice, reading notes, writing, music, and photography.

[Experience](#the-experience) · [Architecture](#architecture-at-a-glance) · [Roadmap](#roadmap) · [Professional portfolio](https://swayam-patel-v1.vercel.app/)

> **Project status:** Design and planning. The repository currently contains documentation only. There is no runnable app, live demo, or installed stack yet.

## Table of Contents

- [Why This Exists](#why-this-exists)
- [The Experience](#the-experience)
- [A Day in Chapters](#a-day-in-chapters)
- [Architecture at a Glance](#architecture-at-a-glance)
- [Design, Accessibility, and Performance](#design-accessibility-and-performance)
- [Planned Stack](#planned-stack)
- [Roadmap](#roadmap)
- [Getting Started](#getting-started)

## Why This Exists

My existing portfolio covers my professional work. This project gives the rest of the picture a place: what I build at college, what I practice after hours, and what I read, write, listen to, and photograph away from a screen.

Organizing it around a day puts each piece of work in context. Academic projects belong in the classroom or lab. LeetCode and GitHub belong at the late-night desk. A notebook can lead to a poem, and a camera can open a set of landscapes. The existing professional portfolio stays a direct link, so nobody has to navigate a 3D scene to find it.

## The Experience

| Element | Planned behavior |
| --- | --- |
| **The room** | One persistent scene and a fixed isometric camera. Furniture enters, exits, or changes position while the room shell stays in place. No free-roam controls. |
| **The timeline** | Scroll over the model to progress through the day, or jump with chapter controls. Scrolling the content panel reads the current chapter without moving time forward. |
| **The content panel** | Desktop starts with a roughly 58:42 split between the model and the content. The panel can expand from a chapter overview to an item detail or full reading view. On mobile, the room sits above the content, with dedicated chapter controls. |
| **Object-to-content links** | Selecting a scene object opens its matching entry. Selecting or focusing the matching entry highlights the object. A bookshelf leads to the reading collection; a workstation leads to project case studies. |
| **Sound** | Original chapter tracks are opt-in and can crossfade as the room changes. Portfolio music and Spotify collections are separate from the soundtrack; starting a track should pause or lower the soundtrack. |

## A Day in Chapters

The chapter list is planned, not a live schedule. Exact times and ordering can change as the scenes and content are built.

| Chapter | Room configuration | What you can explore |
| --- | --- | --- |
| Morning | Bedroom | Introduction, interests, and current focus |
| Commute | Transit-inspired interior | Spotify playlists and listening notes |
| College | Classroom | Education and academic milestones |
| Laboratory | Computer lab | Academic projects, research, and hackathon case studies |
| Library | Reading room | Books, notes, courses, and certifications |
| Travel | Photography studio | Selected landscapes and travel stories |
| Training | Gym | Training routine and workout music |
| Professional | Office workspace | A short experience overview and a link to the existing professional portfolio |
| Late-night coding | Developer studio | GitHub activity, LeetCode practice, and engineering experiments |
| Creative hours | Writing studio | Poems, songs, and reflections |
| Closing | Bedroom at night | Contact links and what I’m working toward |

## Architecture at a Glance

*Target architecture, not a map of implemented files.*

![Planned architecture: the timeline and chapter configuration feed shared state, which coordinates the model, content panel, and audio.](assets/readme/sp24-architecture.svg)

- **Chapter configuration** defines each chapter's time marker, object layout, lighting, transition cues, and soundtrack reference.
- **Shared experience state** coordinates the active chapter, transition progress, selected item, and audio preference. The scene and content panel read the same selection instead of tracking it independently.
- **Scene and content** share stable IDs so an object points to the same entry that the keyboard-accessible panel presents. Case studies, journal entries, galleries, and activity summaries each use formats suited to their content.
- **Content sources** start with curated local files. GitHub and LeetCode can use dated snapshots until a reliable integration is in place. Missing stats stay omitted rather than being replaced with sample numbers.

## Design, Accessibility, and Performance

- **Architectural miniature.** The visual direction is a restrained exhibition model: warm neutral materials, precise silhouettes, soft shadows, and a fixed view. Subtle raised surfaces are reserved for controls and selected states; the content itself uses readable editorial layouts.
- **Readable without 3D.** The model adds context, but chapter navigation and content should remain usable with a keyboard, on reduced motion, and without WebGL. Text and control states should not depend on shadows or hover alone.
- **One renderer.** Keep the canvas mounted during chapter changes, re-use common assets, and preload the next chapter where it helps. Test on integrated graphics and real mobile hardware before making performance claims.
- **Assets with clear reuse rights.** Start with suitable free-to-use models, record their sources and licenses, and build custom assets only where existing ones do not fit. Use only music and photographs cleared for publication.

## Planned Stack

| Layer | Intended tools |
| --- | --- |
| Application and interface | Next.js, TypeScript, Tailwind CSS |
| 3D rendering and assets | Three.js, React Three Fiber, Drei, Blender, glTF/GLB |
| Timeline and state | GSAP, Zustand |
| Sound | Web Audio API |
| Content | Local MDX or JSON; no dedicated backend planned for the first milestone |

## Roadmap

- [ ] **Foundation:** Set up the application, chapter schema, fixed camera, and persistent room shell.
- [ ] **First playable slice:** Build Bedroom → Classroom → Gym as one reversible sequence. Keep one canvas mounted, make direct chapter jumps land in the correct room state, and connect one object to a readable detail panel.
- [ ] **Content and sound:** Add the chapter-specific layouts, original opt-in soundtracks, and remaining room configurations.
- [ ] **Release checks:** Verify keyboard and touch navigation, reduced motion, non-WebGL access, asset licensing, and performance on real devices before publishing a demo.

The first milestone is deliberately small: **one room, three configurations, one continuous transition sequence.**

## Getting Started

There is no application to run yet. Install, development, and build commands will be documented here once the app scaffold and package scripts are committed.

## 📊 Live Stats

<!--LIVE_STATS_START-->
<!-- auto-generated — do not edit manually -->
<!--LIVE_STATS_END-->

---

Built by [Swayam Patel](https://github.com/Sp2736).
