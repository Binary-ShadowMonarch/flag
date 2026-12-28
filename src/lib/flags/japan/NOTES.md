# Japan (Hinomaru)

## Sources

- **Cabinet Office: National Flag and National Anthem** — government link, <https://www.cao.go.jp/en/flag_anthem>.
- **Act on National Flag and Anthem (summary)** — secondary, <https://en.wikipedia.org/wiki/Act_on_National_Flag_and_Anthem>.

Geometry, step titles/explanations, measures, palette, metadata and sources are taken from `flag-data/flags/japan.json` (checked 2026-12-28). The step tab shows the sources only; `officialText` is left empty because the explanations are our own wording and the sources are a government page and a summary.

## Golden values

H = 1, origin bottom-left, y up:

- width = 3/2 H = 1.5
- height = 1
- disc diameter = 3/5 H = 0.6; radius = 0.3
- centre = (0.75, 0.5)

The rendered final flag is tested against `static/reference-japan.svg` (copied from `flag-data/reference/japan.svg`).

## Ambiguities (from `flag-data/flags/japan.json`)

None recorded in the data file.

## Notes

- The palette has two entries: white `#FFFFFF` and Beni red `#BC002D`. Both are marked `approximate` in the data file; the red note states that the 1999 law as summarised in the sources gives no hex value.
- The source note in the older app about Schedule-1 legal text was replaced by the sources above; no `officialText` is quoted.
- Guide lines and labels are built from the measures and final coordinates (rectangle outline, diagonals, disc outline and diameter dimension).
