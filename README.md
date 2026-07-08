# The Lighthouse Protocol — Reddit Hackathon

A first-person mystery built with **Phaser** (2D title) + **Three.js** (3D world).
You return to the lighthouse where your father, Captain Daniel Hayes, vanished twenty
years ago, and descend to recover the four records he hid — then decide what to do
with the truth.

## Full flow

**Surface (lighthouse)** — press **E** at the door →
**Room 1 · The Archive** (Record 1 — The Names) →
**Room 2 · The Sea Caves** (Record 2 — The Routes) →
**Room 3 · The Operations Wing** (Record 3 — The Evidence) →
**Room 4 · Beneath the Lighthouse** (Record 4 — The Final Message) →
**one of three endings**: expose, destroy, or bury.

Each room ends on a "record recovered" screen with a button to the next area. Rooms 2–4
also drop a numeric **fragment** carried forward in `sessionStorage`; the final room
uses those fragments (the names, the gates, the date) as the lighthouse's flash
"characteristic" to unseal the hidden chamber.

## How to run

From this folder:
```
npm install
npm run dev
```
Vite opens the **surface** page. Press **E** at the lighthouse door to descend. Each
room links to the next on completion. Edit anything in `src/` and it hot-reloads.

Production build: `npm run build` (outputs to `dist/`), then `npm run preview`.
> If a build fails to empty `dist/` or rewrite `vite.config.ts`, stop the running
> `npm run dev` server first — it holds file locks on those paths.

## Controls
- **Arrow keys** or **WASD** — move
- **mouse** — look (click to lock the cursor)
- **E** — interact (scan / turn a wheel / dip a print / flip a breaker / play the recorder)
- **Esc** — release the cursor

## The rooms & puzzles (story-driven, not just number pads)

- **Room 1 — The Names** *(unchanged)*: a randomized concrete maze with four sealed
  evidence cupboards; only one scanner answers, guarding a fresh unique-solution ledger code.
- **Room 2 — The Routes** *(`routes.ts`)*: a flooded sea cave. Read the **tide-marks**
  on four sluice-gate wheels and open them **highest-mark first** (the ebbing tide) to
  drain the water and open the chart vault. Turn one out of order and the sea surges back.
- **Room 3 — The Evidence** *(`evidence.ts`)*: a darkroom + surveillance wing. Kill the
  white light, run the print through **Developer → Stop → Fixer** in order, then
  **put a name to every face** (the four names from Room 1) to open the evidence safe —
  revealing your father, alive.
- **Room 4 — The Final Message** *(`final.ts`)*: beneath the lighthouse. Restore power
  (**MAIN → LAMP → LENS**), flash the lamp's **light characteristic** (the record counts,
  in order), route the Fresnel beam onto the chamber sensor, play the final recording,
  then make the last choice.

## Files
- `index.html` / `src/surface.ts` — lighthouse exterior (moving water, sunset sky, ambient audio)
- `archive.html` / `src/main.ts` — Room 1: the maze archive
- `routes.html` / `src/routes.ts` — Room 2: the sea caves (tide-valve puzzle)
- `evidence.html` / `src/evidence.ts` — Room 3: the operations wing (darkroom + face match)
- `final.html` / `src/final.ts` — Room 4: beneath the lighthouse (characteristic + endings)
- `src/engine.ts` — shared first-person engine for Rooms 2–4 (movement, collision, pointer-lock, interactables)
- `src/maze.ts` — pure maze generator · `src/puzzle.ts` — pure ledger-code generator
- `src/textures.ts` — procedural textures
- `src/title.ts` — Phaser title scene
- `public/models/` — drop `.glb`/`.gltf` here to add real models
