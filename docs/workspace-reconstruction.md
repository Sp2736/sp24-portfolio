# Reference Environment C04 — ENGINEERING / The Personal Workspace

**Status:** Local implementation complete; live browser visual verification `NOT VERIFIED` (`DevToolsActivePort` unavailable in automation environment).  
**Brief:** `module-work/room-workspace.md`  
**Chapter / Room:** `professional` → `office` and `engineering` → `developer-studio` (shared `workspace-c04` profile; `src/data/` unchanged; `creative` remains distinct)

---

## 1. Reference Authority & Owner Cleanup Gates

Reconstructed directly from all three owner-supplied reference photographs (`W1`, `W2`, `W3`) of Swayam's home study nook beside the staircase:

1. **Zero clothes hanger / drying line / laundry / hanging towels / cloth on swing or railing** — explicitly enforced in `WORKSPACE_ALLOWED_ROLES` / `WORKSPACE_FORBIDDEN_LAUNDRY_TERMS` (`workspace-layout.ts`) and verified by unit tests.
2. **EXACTLY TWO powered-on physical displays** (`displayCount === 2`):
   - **Display #1 (`laptop-code`):** Open silver 15-inch clamshell laptop on the left (`+Z`) side of the white desk showing original midnight-blue coding-style artwork (file-tree sidebar, indented pseudo-code strokes, right summary pane).
   - **Display #2 (`pc-split`):** Single black external flat monitor on the right (`-Z`) side divided **60/40 simultaneously**: left 60% **analytics/graphs** (grid, rising curve, bar columns, summary blocks), right 40% **music/songs** (abstract dusk-blue/amber square cover art, title/artist bars, track rows, calm progress motif).
   - Separate black PC tower grounded inside the right open cabinet shelf.
3. **EXACTLY ONE tidy white four-socket extension strip** (`count = 1, socketCount = 4`) mounted visibly inside the rear desk apron facing `+X` with 4 distinct dark outlet recesses and restrained tidy dark cord routing. Messy horizontal/diagonal wall & floor wire drapes removed.
4. **Raw photos never shipped:** Zero raw reference photographs, real code lines, router configuration details, door lock/security hardware, personal family art, or brand logos exist in `public/` or source.

## 2. Dimensions, Normalization & Architecture

- **Local dimensions:** `4.90 m (X) × 3.80 m (Z) × 2.75 m (Y)`, wall thickness `0.14 m`, interior clear `X: [-2.31, +2.31]`, `Z: [-1.76, +1.76]`, floor top strictly at `Y = 0`.
- **Single uniform isotropic scale:** Root `<group name="workspace-c04-normalized" scale={[0.97, 0.97, 0.97]}>` → external stage hull **`4.753 × 3.686 × 2.6675 m`**, fitting cleanly inside the shared `5.20 × 4.00 × 2.75 m` plinth.
- **Cutaway & retained supports:** Desk wall (`X = -2.45`) and far window wall (`Z = -1.90`, dark frame/grilles + navy blue/cream patterned curtains) render solid; near `+Z` and camera `+X` stay open. Narrow structural ceiling beam `ws-swing-beam` (`Y: 2.61..2.75`) physically supports both the **brown 3-blade ceiling fan** (`[-0.64, 2.48, -0.55]`) and the **yellow hanging swing chair** (`[0.98, 2.61, -0.55]`).

## 3. Furniture, Staircase, Swing & Personal Accents

- **White two-pedestal desk:** Left (`+Z`) closed drawer cabinet w/ brushed silver pulls; right (`-Z`) open shelves holding the black PC tower, muted books, small steel dish, plain bottle & tucked pull-out keyboard tray.
- **Desk accessories (non-overlapping):** Empty folded silver X-shaped laptop stand, pale natural wood round analog clock (hands derived deterministically from `23:00` = `1380 min`), brown slatted pen cup w/ muted pens, muted red cylindrical portable speaker w/ dark grille & carry handle, black keyboard, black cloth mouse mat + mouse.
- **Black ergonomic mesh chair:** Sculpted charcoal open-mesh backrest w/ silver side strips, padded dark seat, armrests, 5-star caster base grounded at `Y = 0` (distinct from lab burgundy chair).
- **Cream stone staircase (`X: [-2.30, -0.48]`, `Z: [0.91, 1.76]`):** 5 treads + elevated landing, warm brown under-stair wood infill, closed dark brown landing door cropped cleanly at `Y = 2.75`, ornate open black wrought-iron balusters w/ diamond frames & muted brass/gold rosettes (`#B59A56`).
- **Mustard-yellow hanging swing chair:** Clean & empty plush yellow cushions, braided ecru rope webbing (6 strands per side), warm wood spreader bar, upper steel chains anchored strictly into `ws-swing-beam`.
- **Domestic cues:** Plain light inner door panel (`-X, Z=-1.42`), rounded dark wall router w/ tiny pale green LED & neat vertical trunking, generic outlet plate, empty red basket (`[0.12, 0, -1.42]`).

## 4. Ambient Motion & Textures

- **Zero raster textures:** Pure solid PBR & crisp layered procedural geometry (`0` bytes added under `public/`), eliminating reload blackouts under `frameloop="demand"`.
- **Single demand-mode ambient gate:** `AnimatedRoomObjects` enables invalidation only when `isWorkspaceAmbientActive` (`profile === "workspace" && documentVisible && !reducedMotion`). Drives slow ceiling fan (`0.35 rev/s`) and subtle empty swing sway (`±1.2°`, `6.5 s` period). Under reduced motion both screens stay **ON** (static), fan holds calm angle, swing holds `0°`.

## 5. Module 11 Handoff Anchors

- Canonical IDs (untouched in `src/data/`): chapter `engineering`, room `developer-studio`, profile `workspace-c04`.
- Stable scene groups: `workspace-c04-normalized`, `workspace-desk-assembly`, `workspace-desk`, `workspace-laptop`, `display-laptop-code`, `workspace-pc-monitor`, `display-pc-split`, `workspace-pc-tower`, `workspace-keyboard`, `workspace-mouse-mat`, `workspace-folding-stand`, `workspace-clock`, `workspace-pen-cup`, `workspace-red-speaker`, `workspace-extension-strip`, `workspace-office-chair`, `workspace-staircase`, `workspace-ornamental-railing`, `workspace-swing`, `workspace-wall-router`.
- **Follow-up note for C03:** During C04 trig audit, noticed `lab-instructor-chair` inside `laboratory-shell.tsx` (protected during C04) uses `rotationY = +Math.PI / 2`, which points local front `-Z` toward `-X` (wall) instead of `+X` (desk); recommend flipping it to `-Math.PI / 2` in a follow-up patch after C04 sign-off.
