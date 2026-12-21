# Flag Construction Visualizer: New Project Plan (Three.js + Threlte)

## 0. Instructions for the coding agent

- Create a **new repository**. The old one (`Binary-ShadowMonarch/flag`, commit `9e36a9a`) is reference only: do not modify it or copy its geometry or renderer.
- Work through the phases in order. Run the phase's checks and commit before starting the next.
- The numbers in section 4 are the source of truth for geometry. If code disagrees with them, the code is wrong.
- Render with Three.js through Threlte, in a canvas. Do not add a database, backend, auth or CMS.
- Stack: SvelteKit, Svelte 5 runes, TypeScript, pnpm, Tailwind, `adapter-static`.
- `reference-flag.svg` (next to this file) shows the intended final result.

Setup:

```bash
pnpm dlx sv create flag-studio      # minimal, TypeScript; add eslint, prettier, vitest, tailwind
cd flag-studio
pnpm add three @threlte/core @threlte/extras
pnpm add -D @types/three @sveltejs/adapter-static
```

Use current stable releases (`@threlte/core` 8.7 was the latest found when this was written), keep `three` and `@types/three` on the same minor version, and commit the lockfile.

## 1. Goal

A polished, responsive visualizer that builds the flag of Nepal through the 24 clauses of Schedule-1 of the Constitution. Each clause visibly draws itself, labels its points, explains itself, and can be played, paused, stepped and scrubbed. The last state is an exact, clean flag.

## 2. Lessons from the old project (do not repeat)

| Old problem                                        | Rule for the new project                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Canvas did not repaint on step change              | Call `invalidate()` after every imperative scene change                                                 |
| Flag upside down                                   | Three is y-up, like section 4. Use coordinates as they are; never negate y                              |
| Colours looked washed out                          | Turn tone mapping off: `<Canvas toneMapping={NoToneMapping}>` (Threlte applies tone mapping by default) |
| Wrong R, S, T and upward semicircles               | Test geometry against section 4 before rendering anything                                               |
| Invented moon and sun, no border, clause 5 missing | Every mark comes from the construction data                                                             |
| Flag-specific code in the renderer                 | Renderer consumes generic primitives only                                                               |
| Tilted camera, grid cutting through                | Orthographic, front-on camera                                                                           |
| No labels, panels covering the drawing             | Labels on every point; grid layout                                                                      |
| Timer chain broke on manual stepping               | One clock, frame computed from state                                                                    |

## 3. Rendering approach: Threlte canvas

The construction is flat, drawn in a 3D-capable scene so a waving flag can be added later.

- **Camera:** orthographic, facing the XY plane. Fit `flag.bounds` with padding and refit on resize. Auto-zoom animates camera position and zoom. No free orbit during construction (optional pan and pinch zoom only).
- **Lines:** plain `THREE.Line` is 1px wide on most devices. Use `Line2`, `LineGeometry` and `LineMaterial` from `three/addons/lines/` for pixel-width, dashable strokes. Update the material resolution on resize.
- **Draw-on animation:** sample each segment or arc to a polyline and show it up to `progress`, interpolating the last point. Rebuild only the primitive being drawn.
- **Fills:** `ShapeGeometry` with `MeshBasicMaterial`, `toneMapped: false`. No lights needed. Order layers with `renderOrder` and tiny z offsets: paper, border, body, emblems, guides, points, labels.
- **Labels:** `Text` from `@threlte/extras` with a self-hosted font file, scaled by the inverse of camera zoom to stay a constant size, with an outline halo.
- **Render on demand:** run a frame task only while playing or tweening, and stop it when idle.
- **Memory:** dispose replaced geometries and materials.
- **Fallback:** the canvas is client-only. Without WebGL, show a static SVG of the current step with a short notice.

## 4. Geometry specification

Unit: **AB = 1**. Math coordinates, **y up**, A at bottom-left. These map directly to Three.js world XY, so no flipping is needed.

### 4.1 Points (golden values, 6 decimals)

| Pt  | x        | y        | Definition                                |
| --- | -------- | -------- | ----------------------------------------- |
| A   | 0        | 0        | origin                                    |
| B   | 1        | 0        |                                           |
| C   | 0        | 1.333333 | AC = 4/3 AB                               |
| D   | 0        | 1        | AD = AB                                   |
| E   | 0.292893 | 0.707107 | on BD, BE = AB                            |
| F   | 0        | 0.707107 | on AC, level with E                       |
| G   | 1        | 0.707107 | FG = AB                                   |
| H   | 0.25     | 0        | AH = AB/4                                 |
| I   | 0.25     | 1.176777 | vertical through H meets CG               |
| J   | 0        | 1.020220 | midpoint of CF                            |
| K   | 0.5      | 1.020220 | level with J, on CG                       |
| L   | 0.25     | 1.020220 | JK ∩ HI                                   |
| M   | 0.25     | 0.941942 | JG ∩ HI                                   |
| N   | 0.25     | 0.806218 | below M by the distance from M to line BD |
| O   | 0        | 0.941942 | on AC, level with M                       |
| P   | 0.050829 | 0.941942 | circle(L, LN) ∩ line OM, left             |
| Q   | 0.449171 | 0.941942 | same, right                               |
| R   | 0.121281 | 0.849257 | circle(N, NM) ∩ circle(L, LN), left       |
| S   | 0.378719 | 0.849257 | same, right                               |
| T   | 0.25     | 0.849257 | RS ∩ HI                                   |
| U   | 0        | 0.353553 | midpoint of AF                            |
| V   | 0.646447 | 0.353553 | level with U, on BE                       |
| W   | 0.25     | 0.353553 | HI ∩ UV                                   |

Lengths: LN = 0.214002, MN = 0.135723, MQ = 0.199171, TS = 0.128719, TM = 0.092684, TN = 0.043039.

Compute these from definitions (line-line, line-circle, circle-circle intersection). Never hardcode them in app code; use them only in tests, tolerance 1e-5.

### 4.2 Arcs

Angles are counter-clockwise from +x, y up.

| Clause | Centre, radius | Sweep                                                                                                                           |
| ------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 13     | L, LN          | lower half, P → N → Q in appearance. The full semicircle runs π → 2π and crosses line OM exactly at P and Q                     |
| 14     | M, MQ          | lower half, P → Q (π → 2π)                                                                                                      |
| 15     | N, NM          | upper arc R → M → S                                                                                                             |
| 16     | T, TS          | upper half, S → R (0 → π)                                                                                                       |
| 17     | T, TM          | upper arc between its two intersections with circle(L, LN): (0.160301, 0.825925) and (0.339699, 0.825925), passing over the top |

### 4.3 Final shapes

**Crimson body:** polygon A, B, E, G, C.

**Border:** offset that polygon outward by TN with mitred joins, draw it in blue underneath the body. Expected vertices:
`(-0.043039,-0.043039) (1.103905,-0.043039) (0.396798,0.664068) (1.149819,0.664068) (-0.043039,1.411067)`

**Acceptance check:** bounding box is 1.192858 × 1.454106, height/width = **1.2190103** (±1e-6).

**Moon:** union of three white shapes.

1. Crescent: arc 14 from P to Q, then back from Q to P along circle(L, LN) through N.
2. Disc: centre T, radius TM.
3. Eight triangles: bases on radius TM, apexes on radius TS. Base points at 0°, 22.5°, …, 180°; apexes at 11.25° + 22.5°·i for i = 0…7.

The text requires eight equal triangles but does not clearly fix their rotation. The 22.5° phase follows from "eight visible of sixteen" in Article 8, and is an interpretation. Compare with an authoritative drawing before release, and keep the phase as one named constant.

**Sun:** centre W, a 24-vertex star. Apexes on radius LN at 90° + 30°·i; inner vertices on radius MN at 105° + 30°·i. Two apexes lie on line HI, as the clause requires.

Colours: crimson `#DC143C`, blue `#003893`, white `#FFFFFF`. These are the values in the current code; the schedule's method does not give hex values.

## 5. Architecture

```
src/lib/
  geometry/    primitives.ts (Vec2, intersections, sampling, offsetPolygon)  *.test.ts
  flags/       types.ts  registry.ts
               nepal/    construction.ts  steps.ts  index.ts  nepal.test.ts
  player/      player.svelte.ts  frame.ts (pure)  *.test.ts
  render/      FlagCanvas.svelte  Scene.svelte  CameraRig.svelte
               StrokePrimitive.svelte  FillPrimitive.svelte  PointMarker.svelte
  export/      svg.ts
  ui/          StepRail  StepCard  Transport  SettingsMenu  FlagInfo  strings.ts
routes/        +page.svelte   flags/[id]/+page.svelte
```

`geometry`, `flags` and `player` must not import `three` or Threlte.

### 5.1 Types

```ts
type Vec2 = { x: number; y: number };

type Shape =
	| { kind: 'segment'; a: Vec2; b: Vec2 }
	| { kind: 'arc'; c: Vec2; r: number; from: number; to: number }
	| { kind: 'circle'; c: Vec2; r: number }
	| {
			kind: 'point';
			at: Vec2;
			label: string;
			labelDir: 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
	  }
	| { kind: 'fill'; path: PathCommand[]; color: ColorToken };

type Primitive = { id: string; shape: Shape; role: 'guide' | 'outline' | 'final' };

type Step = {
	id: string;
	clause: number;
	phase: 'shape' | 'moon' | 'sun' | 'border';
	title: string;
	explanation: string;
	officialText?: string;
	adds: Primitive[];
	highlights: string[];
	focus?: Box;
	durationMs: number;
};

type Flag = {
	id: string;
	name: string;
	source: { title: string; url: string };
	colors: Record<string, string>;
	bounds: Box;
	steps: Step[];
};
```

### 5.2 Player and frame

- State: `stepIndex`, `progress` (0-1), `playing`, `speed`.
- A frame task (`useTask`) advances `progress` by the frame delta times speed over duration. No timeouts.
- `frame(flag, stepIndex, progress)` is pure and returns a display list: visible primitives, how much of each is drawn, opacity and highlight. The scene only paints that list, so seeking and going backwards need no special code.
- Manual step change: set the index, animate that step, pause. If already playing, continue from there. Play at the end restarts.
- Sync the step to the URL (`?step=13`).

## 6. Step script

| #   | Phase  | Draws                                          | Highlights       | Note                                        |
| --- | ------ | ---------------------------------------------- | ---------------- | ------------------------------------------- |
| 1   | shape  | A, segment AB, B                               |                  |                                             |
| 2   | shape  | AC, C, D, segment BD                           | AB               | right-angle marker at A; tick marks AD = AB |
| 3   | shape  | E                                              | BD, AB           | swing a compass arc of radius AB from B     |
| 4   | shape  | F, segment FG, G                               | E                |                                             |
| 5   | shape  | segment CG                                     | C, G             | outline is now complete                     |
| 6   | moon   | H, segment HI, I                               | AB, CG           |                                             |
| 7   | moon   | J, segment JK, K                               | CF               | show equal-halves ticks                     |
| 8   | moon   | L                                              | JK, HI           | pulse the intersection                      |
| 9   | moon   | segment JG                                     |                  |                                             |
| 10  | moon   | M                                              | JG, HI           |                                             |
| 11  | moon   | perpendicular from M to BD, N                  | BD, HI           | compass swing from M                        |
| 12  | moon   | O, horizontal line through M, extending past Q |                  |                                             |
| 13  | moon   | arc 13, P, Q                                   | LN               |                                             |
| 14  | moon   | arc 14                                         | MQ               |                                             |
| 15  | moon   | arc 15, R, S, segment RS, T                    | arc 13           |                                             |
| 16  | moon   | arc 16                                         | TS               |                                             |
| 17  | moon   | arc 17                                         | TM               |                                             |
| 18  | moon   | 8 triangles one by one, then white moon fill   | arcs 14, 16, 17  | focus on moon                               |
| 19  | sun    | U, segment UV, V                               | AF, BE           |                                             |
| 20  | sun    | W, inner circle radius MN                      |                  |                                             |
| 21  | sun    | outer circle radius LN                         |                  |                                             |
| 22  | sun    | 12 triangles one by one, then white sun fill   | both circles, HI | focus on sun                                |
| 23  | border | crimson fill, then blue border growing outward | TN               | show a TN dimension marker                  |
| 24  | border | fade all guides and labels; finished flag      |                  | explain the rope / pole variant in the text |

Rules:

- The canvas starts as **lines only**. Nothing is filled crimson before step 23. Moon and sun white fills need contrast on the paper background, so give them a light crimson tint until step 23.
- Arcs 13 and 14 are the crescent and stay; the other arcs and circles are guides.
- "Highlights" means accent colour and thicker stroke for the current step, with older guides dimmed.
- `officialText`: copy clause by clause from an official source such as the Nepal Law Commission, and do not paraphrase it inside that field. Some online copies have typos (for example in the definition of L), so check against section 4.

## 7. UI design

```
┌──────────────────────────────────────────────────────────────┐
│ Flag of Nepal · Constructed per Schedule-1      [Info] [⚙]  │
├──────────────┬──────────────────────────────┬────────────────┤
│ STEPS        │                              │ Step 13 of 24  │
│ ▸ Shape  1-5 │        drawing stage         │ Moon           │
│ ▾ Moon  6-18 │     (paper, faint grid)      │ Title          │
│   ● 13       │                              │ Explanation    │
│ ▸ Sun  19-22 │                              │ ▸ Official text│
│ ▸ Border     │                              │ Uses: L, N     │
├──────────────┴──────────────────────────────┴────────────────┤
│  ⏮  ◀   ▶/⏸   ▶  ⏭   ━━━━━●━━━━━━  1×                      │
└──────────────────────────────────────────────────────────────┘
```

- Grid layout: panels never overlap the drawing.
- Below 900px: stage on top (about 55% of the height), step card under it, sticky transport at the bottom, step list in a bottom sheet.
- Look: drafting table. Warm off-white paper, ink-dark lines, one accent for the active step, crimson and blue reserved for the flag. Light and dark themes through CSS variables.
- Progress bar is segmented into the four phases and can be scrubbed.
- Settings: speed (0.5×, 1×, 2×), show labels, show guides, auto-zoom, replay, download PNG (from the canvas) and SVG (generated from the display list).
- Labels: constant pixel size at any zoom, halo stroke behind text, per-point direction to avoid collisions (check L/M, R/T/S, J/L/K).
- Animation: lines and arcs draw on; points scale in; fills fade in. Optional glowing pen tip and compass arm that follow the active arc.
- Keyboard: Space play/pause, ← → step, Home/End. Visible focus. 44px touch targets.
- `prefers-reduced-motion`: no drawing or zoom animation, states switch instantly.
- A canvas is opaque to screen readers: keep step title and explanation in DOM text with `aria-live="polite"`, and give the canvas container a label. UI text stays in HTML, not in the canvas.
- Plain Tailwind or scoped CSS, one approach, not both mixed.

## 8. Phases and acceptance checks

**Phase 1: scaffold.** New project, CI, empty orthographic canvas.
✔ `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build` pass. A test square shows exactly `#DC143C`.

**Phase 2: geometry.** `primitives.ts` and `nepal/construction.ts`, test first.
✔ Every value in 4.1 matches; border vertices and ratio 1.2190103 match; no `NaN`.

**Phase 3: static renderer.** Draw any step at `progress = 1`.
✔ Step 24 matches `reference-flag.svg`. Playwright screenshots for steps 5, 12, 17, 18, 22, 24.

**Phase 4: player and animation.**
✔ Fake-clock tests for play, pause, resume mid-step, seek, speed and end. The canvas updates on every step without touching it. No frames render while idle. Replaying all steps ten times does not grow `renderer.info.memory.geometries`.

**Phase 5: UI.** Layout, step rail, step card, transport, settings, themes.
✔ No overlap or sideways scroll at 390×844, 768×1024 and 1440×900. Keyboard-only run through all 24 steps works.

**Phase 6: polish.** Auto-zoom, pen or compass effect, export, `?step=`, WebGL fallback, README.
✔ Lighthouse accessibility ≥ 95. No console errors. Smooth on a mid-range phone, with device pixel ratio capped at 2.

## 9. Data storage and scaling

**Now: no database.** Steps are part of the program: they change only with a code change, need review and tests, and are served fastest as static files. Git provides versioning.

If the number of flags grows, lazy-load each flag (`import.meta.glob`) and keep a small index (id, name, thumbnail).

**A database becomes necessary** when the server must accept writes: accounts, saved progress across devices, user-submitted flags, comments, or non-developers editing content. Visitor count alone is not a reason when pages are static.

**Is SQLite a concern then?** It depends more on hosting than on size.

| Situation                                                      | Choice                                                                               |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| One server with a persistent disk, mostly reads, modest writes | SQLite in WAL mode, with backups (for example Litestream)                            |
| Serverless or ephemeral filesystem                             | A hosted database (Postgres, or a hosted SQLite service); a local file would be lost |
| Several app servers writing, or sustained concurrent writes    | Postgres                                                                             |

SQLite allows one writer at a time. Short, occasional writes such as flag submissions are a comfortable fit; high-frequency writes such as live progress tracking for many users are the likely pressure point.

**Cheap preparation:** have pages load flags through a `FlagRepository` interface (`list()`, `get(id)`), implemented by static modules today. If a database arrives, only that implementation changes. A starting schema would be:

```sql
CREATE TABLE flags (
  id TEXT PRIMARY KEY, name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft', owner_id TEXT
);
CREATE TABLE flag_versions (
  flag_id TEXT REFERENCES flags(id), version INTEGER,
  schema_version INTEGER NOT NULL, definition JSON NOT NULL,
  created_at TEXT NOT NULL, PRIMARY KEY (flag_id, version)
);
```

Store each definition as one versioned JSON document, not a row per step: it is always read as a whole. User-submitted definitions must be data only (validated against a schema, never executed as code, drawing geometry generated by the app).

## 10. Out of scope for this round

3D waving flag, other countries' flags, a visual flag editor, accounts, Nepali-language UI (keep UI strings in one file so it can be added).

Do not build these now. The first version should leave room for them:

| Later feature      | What keeps the door open now                                                         | What it will need later                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3D waving flag     | Same Three.js stack; final fills can be drawn on their own, without guides or labels | Render fills to a texture with a transparent background, apply to a subdivided plane, wave it in a vertex shader, switch to a perspective camera |
| Other countries    | Registry, generic renderer, no Nepal checks outside `flags/nepal`                    | New shape kinds where needed (ellipse, Bézier)                                                                                                   |
| Visual flag editor | Flag definitions can be serialised to plain data                                     | Schema validation and editing tools                                                                                                              |
| Accounts           | Flags loaded through `FlagRepository` (section 9)                                    | Backend and database                                                                                                                             |
| Nepali UI          | All strings in `ui/strings.ts`; UI text in HTML                                      | Translations and a Devanagari font. Test any Devanagari inside the canvas, as complex-script shaping may not render correctly there              |
