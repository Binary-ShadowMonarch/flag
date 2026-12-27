# Flag Construction Visualizer

An interactive visualizer that builds national flags from the clauses and schedules of their primary legal or regulatory sources. Every point, arc, circle, polygon and fill is computed from the written definitions with no traced artwork. Each clause draws itself on a drafting-table canvas, explains its construction, and can be scrubbed, stepped, replayed or exported.

Currently included: the flag of Nepal (24 clauses of Schedule-1 of the Constitution of Nepal) and the flag of Japan (Act No. 127 of 1999). `/` is the gallery; each flag lives at `/flags/<id>`.

Built with SvelteKit, Svelte 5 runes, TypeScript, Three.js and [Threlte](https://threlte.xyz), and deployed as a static site with `adapter-static`. There is no backend, database, authentication or CMS.

## Quick start

Requires Node.js and pnpm.

```sh
pnpm install
pnpm dev
```

Open the printed local URL. Production checks and build:

```sh
pnpm check   # svelte-check
pnpm lint    # Prettier check + ESLint
pnpm test    # Vitest (geometry, steps, player, SVG export, camera, boundaries)
pnpm build   # static build in build/
pnpm preview # serve the production build locally
```

## Using the visualizer

- **Play / pause:** Space, or the primary transport button.
- **Step:** Left / Right arrows, the previous / next buttons, or pick a clause from the rail.
- **Jump:** Home / End for the first / last clause.
- **Scrub:** Drag the phase-segmented progress bar.
- **Settings:** Playback speed (0.5×, 1×, 2×), point labels, construction guides, auto-zoom, light/dark appearance, replay, and export to PNG or SVG.
- **Deep links:** `?step=13` opens clause 13. Out-of-range values are clamped and invalid values are ignored.
- **Reduced motion:** With `prefers-reduced-motion: reduce`, steps switch instantly with no draw-on or camera-zoom animation.

The PNG export reads the current canvas (including its current theme, labels, guides and view). The SVG export is generated from the same pure display list as the canvas and is self-contained with an optional paper background.

## Architecture

```
src/lib/
  geometry/   Vec2 helpers, line/circle intersections, arc sampling, polygon offset
  flags/      Flag/Step/Primitive types, lazy registry, and one folder per flag
    nepal/    computed construction, 24-step script, palette, gallery preview
    japan/    computed construction, 6-step script, palette, gallery preview
  player/     renderer-agnostic FlagPlayer state, pure frame() display list,
              timeline helpers, URL step parsing
  render/     Threlte scene (camera, strokes, fills, point markers, tool indicator)
  export/     standalone SVG generator and browser download helpers
  ui/         Visualizer shell, rail, card, transport, dialogs, themes, strings
src/routes/   prerendered gallery (/) and /flags/[id] pages, global reset, self-hosted font faces
static/       reference-flag.svg, reference-japan.svg, Noto Sans fonts, robots.txt
```

`geometry`, `flags` and `player` never import Three.js or Threlte. The renderer consumes only generic primitives from the display list, so a new flag is data plus a step script and an SVG export follows automatically.

### Geometry

Section 4 of `docs/plan-phase-one.md` is the source of truth for the construction. `geometry/primitives.ts` provides the line-line, line-circle and circle-circle intersections, arc sampling and mitred polygon offset; `flags/nepal/construction.ts` derives every point and shape from those definitions (`AB = 1`, y-up, A at the origin). Golden values appear only in tests (tolerance `1e-5`), never in app code.

The moon's eight-triangle phase is a named constant (`MOON_RAY_PHASE`), as required by the schedule's interpretive note. The finished flag is compared against `static/reference-flag.svg` by pixel-region sampling in `export/svg.test.ts`.

### Rendering

- Orthographic front-on camera fitted to `flag.bounds` (or the current step's `focus` when auto-zoom is enabled), with eased camera moves.
- `Line2` / `LineGeometry` / `LineMaterial` strokes for constant pixel widths.
- `ShapeGeometry` + `MeshBasicMaterial` (`toneMapped: false`) fills, ordered border → body → emblems.
- `@threlte/extras` `Text` labels with the self-hosted Noto Sans font and a paper-coloured halo.
- Render-on-demand (`renderMode="on-demand"`) with explicit `invalidate()` calls; no frames or tasks run while idle.
- Device pixel ratio capped at 2.
- A pen/compass tip and radius arm follow the currently drawn stroke.
- Geometries and materials are disposed when primitives are replaced.
- If WebGL is unavailable, the stage falls back to a static SVG of the current step plus a notice, while all text, controls and exports remain usable.

## Privacy and hosting

Everything is static. The site only fetches its own assets and uses `localStorage` for the theme preference and per-browser completion ticks. Build with `pnpm build` and serve `build/` from any static host; `200.html` is configured as the SPA fallback for adapter-static, and the gallery and flag pages are prerendered.

## Project checks

Unit and integration tests cover the geometry specification, border ratio, step script, frame purity, fake-clock player timing, timeline scrubbing, URL parsing, SVG/reference comparison, camera fitting, export helpers and WebGL detection, plus an architecture test that enforces the rendering boundary.
