# Flag Construction Visualizer: Phase Two Plan

Builds on `plan.md` (phase one). Reviewed against `flag-main_1.zip`.

## 0. Instructions for the coding agent

- **First** apply `fix-visuals.md`.
- Flag facts, coordinates, colors and sources are in `flag-data.zip`. Use them instead of searching online; its README replaces section 7 where they differ.

- Work in the existing repository. Keep SvelteKit, Svelte 5 runes, TypeScript, Three.js + Threlte, Tailwind-free scoped CSS as it is today.
- Do the phases in order. Run the checks at the end of each phase and commit before starting the next.
- **Phase 2A changes no visible behaviour.** Nepal must look and animate exactly as it does now. Prove it with screenshot tests before touching anything else.
- No database, backend, accounts or CMS. Flags stay static data (section 11).
- Never copy drawings from third-party sites. Compute every drawing from the legal text. Quote only primary legal texts (section 7.3).
- If a requirement is ambiguous, pick the simplest reading, write it in the flag's `NOTES.md`, and continue.

## 1. Where the project stands

Checked by installing, running tests, building, and screenshotting the app at 1440×900 and 390×844.

**Works well:** 81 unit tests pass, the production build succeeds, every Nepal step draws correctly, the final flag is right, the layout holds up on mobile, and the architecture test keeps `three` out of geometry, flags and player. Pure `frame()` function, fake-clock player tests, `?step=` sync, reduced motion, light/dark themes, PNG/SVG export and `strings.ts` are all in place.

**Needs fixing before anything new:**

| #   | Finding                                                                                                                                                                                                                                                                                                 | Action                                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `pnpm check` reports **525 errors in 5 files**, all leftovers from the first project: `src/routes/page.svelte.spec.ts` (491), `src/lib/data/flags/nepal.ts` (25), `src/lib/components/canvas/Scene.svelte` (7), `src/lib/components/ui/FlagInfo.svelte` (1), `src/lib/geometry/NepalFlagBuilder.ts` (1) | Delete these files, plus `src/lib/data/`, `src/lib/components/`, `src/lib/geometry/index.ts` exports of the old builder, and `src/demo.spec.ts` if it only tests a placeholder. `pnpm check` must be clean                                        |
| 2   | `svelte.config.js` still exists (with `adapter-node`). In my environment SvelteKit 3.5.3 stopped with `config_file_unsupported` until it was removed; the real config is in `vite.config.ts`                                                                                                            | Delete it                                                                                                                                                                                                                                         |
| 3   | `PLAN.md` in the repo root is the old phase-one plan                                                                                                                                                                                                                                                    | Move both plans into `docs/`                                                                                                                                                                                                                      |
| 4   | Size. The flag page's main chunk is 979 KB (about 265 KB gzipped; roughly 320 KB gzipped JS in total). The build also emits about 1.9 MB of Draco and Basis decoder files that this app never uses, and the two Noto Sans TTFs are 1.2 MB                                                               | Import only what is used from `@threlte/extras` (the app uses `Text`) and check whether the barrel import is what pulls in the decoders; subset the fonts to Latin and aim for under 100 KB; the gallery must not load Three.js at all (phase 2G) |
| 5   | Step 1 shows a nearly empty stage with a short line at the bottom                                                                                                                                                                                                                                       | Add the ghost silhouette (section 6.4)                                                                                                                                                                                                            |
| 6   | Moon ray rotation is still the interpretation from phase one                                                                                                                                                                                                                                            | Keep it as one named constant and compare it with an authoritative drawing                                                                                                                                                                        |

### Nepal-specific code in generic layers

These break as soon as a second flag exists.

| File                                                                     | Problem                                                                                                     |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `flags/types.ts`                                                         | `ColorToken` is `'crimson' \| 'blue' \| 'white' …`; `StepPhase` is `'shape' \| 'moon' \| 'sun' \| 'border'` |
| `render/colors.ts`                                                       | `resolveColors` reads `crimson`, `blue`, `white` and mixes the tint from crimson                            |
| `player/frame.ts`                                                        | Finds the step whose phase is `'border'` and tints white fills before it                                    |
| `player/types-public.ts`, `render/FillPrimitive.svelte`, `export/svg.ts` | Same assumptions about tint and fill order                                                                  |
| `ui/strings.ts`                                                          | Brand title, meta, about text, `phases` names and `PHASE_ORDER` are all Nepal copy                          |
| `ui/theme.ts`                                                            | One fixed orange accent                                                                                     |
| `routes/+page.svelte`                                                    | `staticFlagRepository.get('nepal')`                                                                         |
| `ui/StepRail.svelte`, `player/timeline.ts`                               | Group by the four fixed phases                                                                              |

## 2. Phase two goals

1. **More flags**, each explained step by step from its official legal or regulatory construction, like Nepal's Schedule-1.
2. **Flag selection changes the interface colours**: the accent takes the colours of the chosen flag.
3. **A much richer interface**: gallery, live measurements, hover links between text and drawing, step thumbnails, a finale.

## 3. Key decisions

| Topic                                 | Decision                                                                                                                                                                                                                                                                          |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Fill accent with the flag's colours" | I read this as: when a flag is selected, the interface accent (buttons, active step, progress, highlighted strokes, selection) switches to that flag's colours, with a light wash of them in the panels. The amount of tinting is a single setting so it can be turned up or down |
| Flag content                          | Data only: no flag-specific code outside `flags/<id>/`                                                                                                                                                                                                                            |
| Provenance                            | Every flag shows how official its construction is: **Law**, **Regulation**, **Construction sheet**, or **Commonly published proportions**. Never present the last two as law                                                                                                      |
| Loading                               | Each flag is its own lazy chunk; the gallery loads only a small index                                                                                                                                                                                                             |
| URLs                                  | `/` gallery, `/flags/<id>?step=N` flag page                                                                                                                                                                                                                                       |

## 4. Phase 2A: clean-up and generalisation

### 4.1 New data model

```ts
type PaletteEntry = {
	name: string; // "Crimson"
	hex: string;
	source: 'law' | 'regulation' | 'approximate';
	meaning?: string;
};

type Flag = {
	id: string;
	meta: {
		country: string;
		officialName: string;
		adopted: string; // ISO date or year
		ratio: { w: number; h: number };
		region: 'asia' | 'europe' | 'africa' | 'americas' | 'oceania';
		difficulty: 1 | 2 | 3;
		provenance: 'law' | 'regulation' | 'construction-sheet' | 'published';
		source: { title: string; url: string };
		secondarySources?: { title: string; url: string }[];
	};
	palette: Record<string, PaletteEntry>;
	brand: { primary: string; secondary?: string }; // palette keys, used by section 5
	phases: { id: string; label: string }[]; // per-flag, replaces StepPhase
	finalizeStepId: string; // before this step, light fills are shown tinted
	bounds: Box;
	steps: Step[];
};

type Step = {
	id: string;
	clause: number;
	phase: string; // phase = id from flag.phases
	kind: 'official' | 'explainer'; // explainer = our extra step, not a legal clause
	title: string;
	explanation: string;
	officialText?: string;
	measures?: Measure[]; // section 6.2
	adds: Primitive[];
	highlights: string[];
	focus?: Box;
	durationMs: number;
};

type Shape = /* existing kinds */ {
	kind: 'dimension';
	a: Vec2;
	b: Vec2;
	label: string;
	offset: number;
};
// fill.color is a palette key
```

### 4.2 Work items

1. Replace `ColorToken` with palette keys plus the UI tokens (`ink`, `paper`, `accent`, `dim`, `tint`).
2. `resolveColors(flag, theme)` builds colours from `flag.palette`. No colour names in code.
3. `frame()`: tint fills until `finalizeStepId`; fade guides on the last step. No phase names.
4. `StepRail`, `timeline.ts`, `strings.ts`: phases come from `flag.phases`.
5. Move Nepal copy (title, subtitle, about text, phase labels) into `flags/nepal/copy.ts`. `strings.ts` keeps only interface text.
6. Add geometry helpers needed by other flags: `regularPolygon`, `starPolygon(centre, outerR, innerR, points, rotation)`, `rectPath`, `circlePath`, `stripes`, and keep `lineLine`, `lineCircle`, `circleCircle`, `offsetPolygon`.
7. Split `nepal/steps.ts` (551 lines) into a small declarative step builder so a new flag needs roughly 100 lines.
8. Make the registry lazy: `listMeta()` returns the index; `load(id)` dynamically imports one flag.
9. Add routes `/` and `/flags/[id]` (`entries()` for prerender). Until the gallery exists `/` redirects to `/flags/nepal`.
10. Do the clean-up in section 1.

### 4.3 Checks

- `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build` all pass.
- Playwright screenshots of Nepal steps 1, 12, 18, 24 (desktop) and 13 (mobile) match the current look, within a small pixel tolerance.
- Architecture test extended: no `nepal`, `crimson`, `moon` or `sun` strings outside `flags/nepal/` and tests.
- Contract test over every flag in the registry (section 9).

## 5. Phase 2D: flag-colour accent

### 5.1 Derivation

`deriveAccent(hex, theme)` in OKLCH (keep hue and chroma, move lightness) returns:

| Token               | Rule                                                                  |
| ------------------- | --------------------------------------------------------------------- |
| `--accent`          | Fill colour for buttons, bars, badges. At least 3:1 against `--paper` |
| `--accent-ink`      | Text and icon colour. At least 4.5:1 against `--surface`              |
| `--accent-contrast` | Text on an accent fill: near-black or white, whichever reaches 4.5:1  |
| `--accent-soft`     | Accent at 11 to 14% alpha for hovers and selections                   |
| `--accent-ring`     | Focus ring, at least 3:1                                              |

Run it for light and dark separately. If the primary colour is white, pale yellow or otherwise unusable, try `brand.secondary`, then fall back to the neutral ink colour. Do not ship a colour that fails the thresholds.

### 5.2 Where it appears

- Interface: play button, active rail item, step badge, progress fill, focus ring, selected gallery card, links.
- Canvas: the "current" and "highlight" stroke colour (`colors.accent` already exists).
- Progress bar: segments take the flag's colours in turn, one per phase.
- Top bar: a thin stripe of the flag's palette.
- Panels: a 4 to 6% wash of the primary colour over `--panel` and `--paper`. Never behind body text at less than 4.5:1.
- Browser tab: `theme-color` meta tag and a generated SVG favicon of the finished flag.

### 5.3 Transition on selection

- Register the colours with `@property` (`syntax: '<color>'`) and transition them for about 400 ms.
- Tween the canvas `RenderColors` over the same time and call `invalidate()` each frame.
- In the gallery, selecting a card uses the View Transitions API through SvelteKit's `onNavigate`: the card's colour expands into the page. Where unsupported, navigate without it.
- `prefers-reduced-motion`: switch instantly.

### 5.4 Checks

- Unit test: for every flag, in light and dark, the five token rules above pass.
- Visual test: Nepal shows crimson accents, Japan its red, Bangladesh its green.
- Switching flags never leaves a flash of the previous accent after the transition.

## 6. Phase 2E: richer interface

### 6.1 Gallery (`/`)

- Responsive grid of cards. Each card has a **live mini preview** of the finished flag (generated from the same display list as the SVG export, not images), name, country, difficulty dots, number of steps, and a provenance badge.
- Search, region filter, difficulty filter, and sort (alphabetical, difficulty).
- Hover plays a fast preview of the construction (first 2 s, loops).
- Cards show a "completed" tick for flags the viewer finished (local storage, wrapped in try/catch, no server).

### 6.2 Flag page

- **Identity header:** flag name, adopted year, ratio chip (for example `2:3`), provenance badge, link to the source.
- **Step card tabs:** _Explain_ · _Official text_ · _Maths_. _Maths_ lists the formula for each new point or length, for example `T = RS ∩ HI`, and its value in units of the base length.
- **Live measurements:** each step can declare `measures` such as `AB = 1`, `radius = 3/10 H`. Show them in the card and as dimension lines on the canvas (`dimension` shape), fading in with the step.
- **Linked hover:** hovering a letter or measurement in the card highlights the matching primitive on the canvas. Hovering a point on the canvas shows how it was defined and jumps to the step where it appeared.
- **Rail thumbnails:** each step in the rail shows a tiny preview of the drawing at that step (built from `frame()`, rendered as SVG).
- **Stage toolbar:** zoom in/out/fit, labels, guides, ghost silhouette. Pinch and drag on touch devices.
- **Mobile:** swipe left/right on the stage or card changes step; the step card becomes a bottom sheet with a drag handle.
- **Command palette** (`Ctrl/Cmd+K`): jump to any flag or step by name.
- **Share:** copy a link with `?step=`; export PNG and SVG keep working for every flag.

### 6.3 Finale

When the last step completes: guides dissolve, the flag gets a short highlight sweep, and a summary panel opens with: the colours (name, hex, meaning, and whether the value comes from law or is approximate), the proportions, adoption date, and two or three facts. Include a _Replay_ and _Next flag_ button. Mark the flag completed.

### 6.4 Ghost silhouette

A faint outline of the finished flag (about 6% ink, toggle in the toolbar, on by default) so step 1 never looks empty and viewers see what is being built. Included in exports only when guides are included.

### 6.5 Drawing tools

Extend `ToolIndicator`: a compass that swings open to the radius for arcs and circles, a ruler for segments, a pen tip glow. Keep it purely visual and off with reduced motion.

### 6.6 Checks

- Keyboard-only use of every control; focus order is logical.
- No layout shift when switching tabs or steps.
- Gallery renders 12 cards smoothly on a mid-range phone.

## 7. Flags

### 7.1 Roster

| Batch | Flag           | Why                                                                                         | Primary source                                                    | Status                             |
| ----- | -------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------- |
| 1     | **Japan**      | Simplest; proves the generic pipeline                                                       | Act on National Flag and Anthem, 1999                             | Verified                           |
| 1     | **Bangladesh** | Offset disc, ratio not 2:3                                                                  | People's Republic of Bangladesh Flag Rules, 1972                  | Verified                           |
| 1     | **Turkey**     | Closest to Nepal: circle-circle intersections, star                                         | Turkish Flag Law No. 2893 and regulation, with construction sheet | Verified                           |
| 1     | **Pakistan**   | Official construction defined by the Constituent Assembly: circles and a star on a diagonal | Constituent Assembly definition                                   | Partly verified. Get the full text |
| 2     | India          | 24-spoke wheel                                                                              | Bureau of Indian Standards, IS 1:1971                             | To verify                          |
| 2     | Switzerland    | Square flag, cross proportions                                                              | Federal law on coats of arms and other emblems                    | To verify                          |
| 2     | South Africa   | Y-shaped band geometry                                                                      | Government notice of 1994                                         | To verify                          |
| 2     | United States  | Stripes and 50-star grid                                                                    | Executive Order 10834                                             | To verify                          |
| 2     | Brazil         | Celestial globe, 27 stars                                                                   | Law No. 5700                                                      | To verify (hard)                   |

Batch 1 is the target for this phase. Batch 2 is optional (phase 2H). A flag whose official text cannot be found is not added.

### 7.2 Golden values for batch 1

Computed from the sources above. Unit: hoist height H = 1, origin at bottom-left, y up. Tolerance 1e-6 in tests. The agent must still derive these in code and use the table only as a check.

**Japan** (ratio 2:3; disc diameter 3/5 H, exactly centred)

| Item        | Value       |
| ----------- | ----------- |
| Length      | 1.5         |
| Disc centre | (0.75, 0.5) |
| Disc radius | 0.3         |

The 1999 law gives no colour values, so mark the red as `approximate` (a deep red such as `#BC002D`).

**Bangladesh** (ratio 10:6; disc radius 1/5 of the length; centre on the perpendicular at 9/20 of the length, on the horizontal midline)

| Item        | Value       |
| ----------- | ----------- |
| Length      | 1.666667    |
| Disc centre | (0.75, 0.5) |
| Disc radius | 0.333333    |

**Turkey** (ratio 2:3, width G = 1)

| Item                                    | Value                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Length                                  | 1.5                                                                                                     |
| White hem at hoist                      | 1/30 = 0.033333                                                                                         |
| Outer circle: centre, radius            | (0.533333, 0.5), 0.25                                                                                   |
| Inner circle: centre, radius            | (0.595833, 0.5), 0.2                                                                                    |
| Horn line x (circle intersection)       | 0.744583                                                                                                |
| Horn points y                           | 0.366308 and 0.633692                                                                                   |
| Star circle: centre, radius             | (0.854167, 0.5), 0.125                                                                                  |
| Star points (one point faces the hoist) | (0.729167, 0.5), (0.815540, 0.381120), (0.955290, 0.426530), (0.955290, 0.573470), (0.815540, 0.618880) |

Two cross-checks from the law's dimension table must hold: the distance from the left edge of the inner circle to the horn line is **279/800 = 0.34875**, and the star's left point passes the horn line by **0.015417**. Both reproduce with the values above.

**Pakistan:** derive from the Constituent Assembly text. Build and verify it the same way as Nepal (section 7.4), then add the golden table to its `NOTES.md`.

### 7.3 Content rules

- Step text is written in our own words. `officialText` holds the legal clause only when it comes from a primary source (law commission, gazette, government site). Do not copy text from Wikipedia, Flags of the World, or other sites; cite them as secondary sources if used for cross-checking.
- Each flag needs `kind: 'official'` steps for every clause or dimension in the law, and may add `kind: 'explainer'` steps (colours, symbolism). The rail and card label explainer steps clearly.
- Many laws are short (Japan has two sentences). Make that a feature: 3 to 8 short steps, each with a measurement shown. Do not invent geometry the law does not give.
- Colour values: use the law's if it gives them, otherwise an approximate hex marked as such.

### 7.4 Authoring checklist (every flag)

1. Create `flags/<id>/NOTES.md`: source links, the clauses in order, ambiguities and how each was resolved.
2. Compute all points independently (a small script), including the final ratio, and keep the script's output as the golden table.
3. Write the flag as data with the step builder. All numbers come from geometry helpers, not literals.
4. Test: golden values, ratio, no `NaN`, bounds contain the final shapes.
5. Render the final state and an independent reference image (an SVG built straight from the golden table). Compare them; keep both as screenshot fixtures.
6. Fill in `meta`, `palette`, `brand`, copy, and `measures`.
7. Run the contract test and the accent contrast test.

## 8. Phases

| Phase             | Content                                                                     | Done when                                                                                                                                                                                                                                                                 |
| ----------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **2A**            | Section 4                                                                   | Nepal unchanged in screenshots; `pnpm check` clean; no Nepal strings in generic code                                                                                                                                                                                      |
| **2B**            | Authoring kit + **Japan**                                                   | Japan plays 3 to 8 steps end to end through `/flags/japan`; golden tests pass                                                                                                                                                                                             |
| **2C**            | Gallery, flag routes, lazy loading, completion ticks                        | Switching between Nepal and Japan works with `?step=`; back/forward works; direct links work when hosted as static files                                                                                                                                                  |
| **2D**            | Section 5                                                                   | Contrast tests pass for all flags in both themes; transition looks smooth                                                                                                                                                                                                 |
| **2E**            | Section 6                                                                   | All items in 6.1 to 6.5 present; keyboard and mobile checks pass                                                                                                                                                                                                          |
| **2F**            | **Bangladesh, Turkey, Pakistan** through the checklist                      | Each flag has `NOTES.md`, golden tests, reference screenshot                                                                                                                                                                                                              |
| **2G**            | Polish: font subset, bundle review, accessibility audit, README, deployment | Lighthouse accessibility ≥ 95 on gallery and flag page; fonts under 100 KB; no Draco or Basis files in the build; gallery route loads no Three.js; flag route JS no larger than today's roughly 320 KB gzipped (aim lower), with the flag's own chunk under 30 KB gzipped |
| **2H** (optional) | Batch 2 flags; 3D finale; practice mode                                     | Each stands alone and can be dropped without affecting the rest                                                                                                                                                                                                           |

### 8.1 Optional 3D finale (2H)

A "Fly it" button after the finale. Render the final fills (no guides, no labels, transparent background) to a texture, apply it to a subdivided plane, move it with a vertex shader, and switch to a perspective camera. The flag's edge must stay correct for non-rectangular flags such as Nepal's: use the texture's alpha. Pause the wave when the tab is hidden.

### 8.2 Optional practice mode (2H)

"Try it yourself" replays a step with the points hidden; the viewer clicks where they think the point goes and the app shows the distance from the true location. Keep it per step, with no scores stored anywhere.

## 9. Testing

- **Contract test over the registry** (runs for every flag automatically): unique step ids; clauses ascending; every `highlights` id appears in an earlier step; phase ids exist; `finalizeStepId` exists; the last step leaves only `final` primitives; bounds contain all final shapes; palette keys used by fills exist; no `NaN` or infinite numbers; durations positive.
- **Golden tests** per flag (section 7.2 style).
- **Accent tests**: section 5.4.
- **Screenshot tests** (Playwright): final state of every flag, one mid-step per flag, gallery, mobile flag page, both themes.
- **Architecture test**: `three` and Threlte stay out of geometry, flags and player; no flag names or colour names in generic code.
- **Budgets** in CI: JS size of the gallery route and a flag route (baseline: about 320 KB gzipped for the flag page today), font size, and a check that the build contains no `draco` or `basis` files.

## 10. Risks and open questions

| Risk or question                                                  | Handling                                                                                                            |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Colour intent of "fill accent"                                    | Reading in section 3. Tell me if you meant something else, such as filling the whole stage background with the flag |
| Laws that give no colours                                         | Marked `approximate` and shown that way in the finale                                                               |
| Ambiguous geometry (moon rays in Nepal, Turkish star orientation) | Record the choice in `NOTES.md`, keep it as one constant, compare with an authoritative drawing                     |
| Unofficial or secondary construction sheets                       | Only used to cross-check; label provenance honestly                                                                 |
| Too many flags making the gallery heavy                           | Index is small and flag chunks are lazy; previews drawn from data                                                   |
| Roster                                                            | Four flags first; more only after the pipeline proves itself                                                        |

## 11. Storage and scale

Still no database. Fifteen to thirty flags as lazy static modules are a few hundred kilobytes in total, versioned by git and reviewed in pull requests.

Reconsider only if the site needs to accept writes (user-submitted flags, accounts, saved progress across devices) or if non-developers must edit flags. `FlagRepository` already hides where flags come from; add `listMeta()` now so the gallery never needs full flag data. The SQLite versus Postgres guidance and the versioned-JSON schema in `plan.md` section 9 still apply unchanged.

## 12. Out of scope for phase two

Accounts, user-submitted flags, a visual flag editor, a backend, Nepali or other translations of the interface (keep the strings seam: interface text in `strings.ts`, flag text in each flag's `copy.ts`), historic and sub-national flags.
