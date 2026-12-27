# Authoring a flag

Every flag lives in its own folder under `src/lib/flags/<id>/`. Nothing
flag-specific belongs in shared code: the registry discovers folders through
`meta.ts` and `index.ts`.

## Folder layout

```
flags/<id>/
  NOTES.md          source links, clause order, ambiguities, golden table
  construction.ts   geometry derived from primary legal text (no drawing copied)
  palette.ts        PaletteEntry map; mark colours without legal values approximate
  copy.ts           title, subtitle, phase labels, about text, facts
  meta.ts           FlagMeta, FlagBrand and the small FlagIndexEntry for listMeta()
  steps.ts          declarative steps built with step-builder helpers
  index.ts          assembles Flag, exports `flag` and `flagIndex` is in meta.ts
  <id>.test.ts      golden values and bounds
```

Add `reference-<id>.svg` under `static/` from the golden table and compare it
with `renderFlagSvg` in an export test.

## Checklist

1. Read the primary legal or regulatory text. Record the source URL and quote in
   `NOTES.md` in clause order. Never copy a drawing from a third-party site.
2. Compute every point and dimension with an independent script (height H = 1,
   origin bottom-left, y up) and record its output as the golden table. Golden
   values belong in tests, never in app code; tests use a 1e-6 tolerance for new
   flags.
3. Build `construction.ts` from `geometry/primitives.ts` helpers (`lineLine`,
   `lineCircle`, `circleCircle`, `offsetPolygon`, `regularPolygon`,
   `starPolygon`, `rectPath`, `circlePath`, `stripes`). Derive numbers from the
   legal ratios where possible.
4. Write `steps.ts` using `defineSteps` and the primitive builders (`point`,
   `segment`, `arc`, `circle`, `fillPolygon`, `fillPath`, `dimension`, `tick`).
   Legal steps use `kind: 'official'` and quote primary text in `officialText`;
   extra colour or context steps use `kind: 'explainer'`. Keep short laws to 3–8
   short steps and give every step a `measures` entry.
5. Give each module `phases` (contiguous phase ids used by the steps), a
   `finalizeStepId` (from this step onward light fills show their true colour),
   `brand` palette keys, and honest `provenance` (`law`, `regulation`,
   `construction-sheet` or `published`).
6. Fill `meta`, `palette`, `brand`, `copy` and `measures`. If the law names a
   colour without a numeric value, set the palette entry source to
   `approximate`.
7. Run the golden test, the registry contract test in `flags/contract.test.ts`,
   the architecture test, the SVG reference comparison and an accent-contrast
   test. Check `/flags/<id>` in a browser for console errors and all steps.
