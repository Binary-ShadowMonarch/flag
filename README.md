# Flag Construction Visualizer

An interactive visualizer that builds national flags from the clauses and schedules of their primary legal or regulatory sources. Every point, arc, circle, polygon and fill is computed from the written definitions with no traced artwork. Each clause draws itself on a drafting-table canvas, explains its construction, and can be scrubbed, stepped, replayed or exported.

Currently included: Nepal (24 clauses of Schedule-1 of the Constitution of Nepal), Japan (Act No. 127 of 1999), Bangladesh (Flag Rules, 1972), Türkiye (Flag Law No. 2893 and Regulation 85/9034) and Pakistan (Constituent Assembly Resolution of 11 August 1947). `/` is the gallery; each flag lives at `/flags/<id>`.

Built with SvelteKit, Svelte 5 runes, TypeScript, Three.js and [Threlte](https://threlte.xyz), and deployed as a static site with `adapter-static`. There is no backend, database, authentication or CMS.

## Quick start

Requires Node.js and pnpm.

```sh
pnpm install
pnpm dev
```

Production checks and build:

```sh
pnpm check          # svelte-check
pnpm lint           # Prettier check + ESLint
pnpm test           # Vitest (geometry, steps, player, SVG export, accents, boundaries)
pnpm build          # static build in build/
pnpm check:budgets  # gzipped route/chunk/font budgets and decoder-asset check
pnpm preview        # serve the production build locally
```

## Using the visualizer

### Gallery

- Responsive cards with a live vector preview, name, country, difficulty dots, step count, provenance badge and a completion tick stored in this browser.
- Search by flag, country or source title; filter by region or difficulty; sort alphabetically or by difficulty.
- Hovering or focusing a card plays a fast looping preview of the first two seconds of its construction.
- `Ctrl/Cmd + K` (or the **Jump to** button) opens the command palette to jump to any flag or step by name.

### Flag page

- **Identity header:** name, ratio chip, provenance badge, adoption year and a link to the primary source.
- **Step card tabs:** _Explain_, _Official text_ and _Maths_, with live measurements, point chips and formula rows.
- **Linked hover:** hover a point chip or measurement in the card to highlight it on the canvas; hover a construction point on the canvas to see how it was defined and click to jump to its step.
- **Stage toolbar:** zoom in/out/fit, point labels, construction guides and the ghost silhouette of the finished flag. Pinch to zoom and drag to pan on touch devices.
- **Rail thumbnails:** every step shows a small SVG preview of the drawing at that point.
- **Playback:** Space plays or pauses, Left/Right arrows step, Home/End jump to the start or finish, and the phase-coloured progress bar can be scrubbed.
- **Settings:** playback speed, point labels, construction guides, auto-zoom, light/dark appearance, flag colour tint strength (subtle, standard or strong), replay, PNG/SVG export and about/source notes.
- **Share:** copy a link that keeps the current `?step=N` clause.
- **Finale:** finishing the last step fades the guides, runs a short highlight sweep, marks the flag completed and opens a summary of colours, proportions, adoption date and notes, with _Replay_ and _Next flag_.
- **Deep links:** `?step=13` opens clause 13. Out-of-range values are clamped and invalid values are ignored.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, steps switch instantly, camera/accent transitions are disabled and drawing tools are hidden.

The PNG export reads the current canvas (including its current theme, labels, guides and view). The SVG export is generated from the same pure display list as the canvas and is self-contained with an optional paper background; the ghost silhouette is included only when guides are included.

## Architecture

```
src/lib/
  color.ts        sRGB hex parsing, mixing and WCAG contrast helpers
  accent.ts       OKLCH conversion and flag-colour accent derivation
  theme-base.ts   neutral light/dark surfaces and ink
  progress.ts     localStorage completion ticks (try/catch guarded)
  geometry/       Vec2 helpers, intersections, arc sampling, polygon offset,
                  regular polygons, stars, rectangles, circles and stripes
  flags/          Flag/Step/Primitive types, lazy registry and one folder per flag
    nepal/        computed construction, 24-step script, palette, gallery preview
    japan/        computed construction, 6-step script, palette, gallery preview
    bangladesh/   computed construction, 6-step script, palette, gallery preview
    turkey/       computed construction, 7-step script, palette, gallery preview
    pakistan/     computed construction, 7-step script, palette, gallery preview
  player/         renderer-agnostic FlagPlayer state, pure frame() display list,
                  timeline helpers, URL step parsing
  render/         Threlte scene (camera, strokes, fills, point markers, dimensions,
                  tool indicator), preview/favicon helpers, SVG fallback
  export/         standalone SVG generator and browser download helpers
  ui/             Visualizer shell, gallery, command palette, finale, rail, card,
                  transport, dialogs, themes, strings
src/routes/       prerendered gallery (/) and /flags/[id] pages, global reset
scripts/          check-budgets.ts (CI bundle/font/decoder budgets)
static/           reference SVG fixtures for each flag, subset Noto Sans fonts
docs/             phase plans and docs/flag-authoring.md
```

`geometry`, `flags` and `player` never import Three.js or Threlte. The renderer consumes only generic primitives from the display list, so a new flag is data plus a step script and an SVG export follows automatically. See `docs/flag-authoring.md` for the per-flag checklist and `docs/plan-phase-two.md` for the roadmap.

### Geometry

Section 4 of `docs/plan-phase-one.md` is the source of truth for Nepal's construction. `geometry/primitives.ts` provides the line-line, line-circle and circle-circle intersections, arc sampling and mitred polygon offset; `flags/nepal/construction.ts` derives every point and shape from those definitions (`AB = 1`, y-up, A at the origin). Golden values appear only in tests (tolerance `1e-5`), never in app code. The moon's eight-triangle phase is a named constant (`MOON_RAY_PHASE`), as required by the schedule's interpretive note.

Japan's construction is derived from Schedule item 1 of Act No. 127 of 1999 (`H = 1`, width `3/2 H`, disc diameter `3/5 H`, centred). Its golden values are checked to `1e-6`; the red hex is marked `approximate` because the Act names the colour without numerical values. Both flags are compared against independent SVG fixtures in `static/` by pixel-region sampling in their export tests.

### Flag-colour accents

`accent.ts` converts the flag's primary colour to OKLCH, keeps its hue and chroma, and moves only lightness until it clears the contrast thresholds: `--accent` ≥ 3:1 on paper, `--accent-ink` ≥ 4.5:1 on surface and soft tints, `--accent-contrast` ≥ 4.5:1 on accent fills, `--accent-ring` ≥ 3:1, and `--accent-soft` at 11–14% alpha. Unusable colours (white, pale yellow, grey) fall back to `brand.secondary`, then neutral ink. Light and dark themes are derived separately and covered by unit tests for every registered flag. `@property` registrations transition the CSS tokens; the canvas interpolates its `RenderColors` over the same 400 ms.

### Rendering

- Orthographic front-on camera fitted to `flag.bounds` (or the current step's `focus` when auto-zoom is enabled), with user zoom/pan and eased camera moves.
- `Line2` / `LineGeometry` / `LineMaterial` strokes for constant pixel widths, plus dimension brackets and labels.
- `ShapeGeometry` + `MeshBasicMaterial` (`toneMapped: false`) fills, ordered by layer; a faint 6% ink ghost silhouette of the finished flag sits behind construction.
- `@threlte/extras`'s `Text` component is imported directly (not via its barrel) with the self-hosted subset Noto Sans font and a paper-coloured halo. This keeps unused GLTF/Draco/Basis decoders out of the build.
- Render-on-demand (`renderMode="on-demand"`) with explicit `invalidate()` calls; no frames or tasks run while idle.
- Device pixel ratio capped at 2.
- A pen/compass/ruler tip follows the active stroke; reduced motion disables it.
- Geometries and materials are disposed when primitives are replaced.
- If WebGL is unavailable, the stage falls back to a static SVG of the current step plus a notice, while all text, controls and exports remain usable.

## Privacy and hosting

Everything is static. The site only fetches its own assets and uses `localStorage` for the theme, flag-colour tint strength and per-browser completion ticks (all guarded with try/catch). Build with `pnpm build` and serve `build/` from any static host; `200.html` is configured as the SPA fallback for adapter-static, and the gallery and flag pages are prerendered.

## Project checks

- Unit and integration tests cover geometry, golden values for every flag, border ratio, step scripts, frame purity, fake-clock player timing, timeline scrubbing, URL parsing, accent derivation and contrast, SVG/reference comparison, dimensions/ghost export, camera fitting, preview/favicon helpers, export helpers and WebGL detection.
- Architecture tests enforce the rendering boundary and keep flag-specific names out of generic code; a contract test runs over every registered flag and its gallery preview.
- `pnpm check:budgets` enforces gzipped JS budgets (gallery ≤ 90 KB, flag route ≤ 320 KB, lazy chunks ≤ 30 KB), fonts under 100 KB total, and no Draco/Basis/WebAssembly decoder assets in the build. CI runs it after `pnpm build`.
- The self-hosted Noto Sans fonts are subset to Latin, punctuation and the symbols used by the interface (about 19 KB each).
- Lighthouse accessibility audits score 100 on the gallery and flag pages.
