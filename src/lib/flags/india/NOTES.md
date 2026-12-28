# India (Tiranga)

## Sources

- **Know India: the national flag** — government, <https://knowindia.gov.in/national-flag.php>.
- **Flag Code of India: sizes table** — secondary, <https://www.homeaffairs.gov.in/flag-code-of-india>. Note: chakra to flag size pairs give a diameter of 0.925 of the band.
- **Flags of the World** — secondary, <https://crwflags.com/fotw/flags/in.html>.

Metadata, geometry, palette, step titles/explanations, measures and sources are taken from `flag-data/flags/india.json` (checked 2026-12-28). Step explanations are our own wording; `officialText` is left empty and the step tab lists the sources.

## Golden values

H = 1, origin bottom-left, y up:

- length = 3/2 H = 1.5
- height = 1
- band height = H/3 = 0.333333
- chakra centre = (0.75, 0.5)
- rim outer radius = 0.154167
- rim inner radius = 0.135667
- hub radius = 0.026208
- 24 spokes, 15° apart, starting at the top

The rendered final flag is tested against `static/reference-india.svg` (copied from `flag-data/reference/india.svg`).

## Ambiguities (from `flag-data/flags/india.json`)

- Rim thickness, hub size and spoke shape are illustrative. The exact chakra drawing is in IS 1, which was not checked.

## Notes

- The palette has four entries: saffron `#FF671F`, white `#FFFFFF`, green `#046A38`, navy `#06038D`. All are marked `approximate` in the data file.
- The rim is rendered as an annular fill (outer circle with a circular inner hole, even-odd fill rule).
- The 24 spokes are thin quadrilaterals radiating from the hub to the inner rim, starting at the top (12 o'clock) and spaced 15° apart.
- No `officialText` is quoted; sources are listed as government and secondary.
