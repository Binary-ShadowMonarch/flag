# Pakistan

## Primary source

- **Constituent Assembly of Pakistan Debates**, 11 August 1947, “Resolution re: National Flag of the Federation of Pakistan”, moved by the Honourable Mr. Liaquat Ali Khan, pages 21–22 of the official record.
- National Assembly of Pakistan PDF: <https://www.na.gov.pk/uploads/documents/1434523779_849.pdf>

The quoted text in `steps.ts` is copied from the resolution as printed in the Constituent Assembly record:

- “A dark green rectangular flag in the proportion of length to width 3 : 2 with a white vertical bar at the mast, the green portion bearing a white crescent in the centre and a five pointed white heraldic star.”
- “The size of the white portion being one-fourth the size of the flag, nearest the mast, the remainder three-fourths being dark green.”
- “Draw the diagonal from the top right hand corner to the bottom left corner of the green portion. On this diagonal establish two points ‘A’ and ‘B’. Point ‘A’ at a distance equidistant from top right and bottom left hand corners of the green portion, i.e., the centre of the green portion. Point ‘B’ at a distance from the top right hand corner equal to 13/20th the width of the flag. With centre point ‘A’ and radius 3/10th the width of the flag describe the arc of a circle. With centre point ‘B’ and radius 1/4th the width of the flag describe a second arc. The enclosures made by these two arcs form the crescent. The dimensions of the five pointed white heraldic star are determined by drawing a circle 1/10th the width of the flag. The circle surrounds the five points of the heraldic star. The star lies with one point on the diagonal and pointing to the top right hand corner of the flag. The tip of this point lies on the diagonal at a point where the larger arc of the crescent, if completed, cuts the diagonal.”

## Clauses and how they are read

| Step | Source clause                                 | Reading                                                                                                                             |
| ---- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1    | 3 : 2 field; white portion one-fourth at mast | H = 1, L = 3/2 H = 1.5 H; white bar width = L/4 = 3/8 H = 0.375 H; green width = 9/8 H = 1.125 H.                                   |
| 2    | Diagonal, A, B                                | Green centre A = (0.9375, 0.5) H; B = top-right + 13/20 H along the diagonal = (1.014183943, 0.568163505) H.                        |
| 3    | Arc centre A radius 3/10 width                | Outer circle radius 0.3 H; outer crescent arc is the part away from B.                                                              |
| 4    | Arc centre B radius 1/4 width; enclosure      | Inner circle radius 0.25 H; horn points are the circle intersections; crescent is the region inside A and outside B.                |
| 5    | Star circle 1/10 width; tip on diagonal       | Star circle radius 0.1 H; tip = A + 0.3 H toward top-right = (1.161722796, 0.699309152) H; centre = tip − 0.1 H along the diagonal. |
| 6    | Five-pointed heraldic star on the circle      | Five outer points at 72° intervals starting along the diagonal; inner vertices from the regular pentagram.                          |
| 7    | Colours and finished flag                     | White hoist bar, dark green remainder, white crescent and star; colours are named without numeric values.                           |

## Golden table

Independent computation with H = 1, origin bottom-left, y up:

```json
{
	"length": 1.5,
	"whiteWidth": 0.375,
	"greenWidth": 1.125,
	"A": [0.9375, 0.5],
	"diagonalLength": 1.505199322349037,
	"B": [1.0141839428556212, 0.5681635047605521],
	"outer": { "radius": 0.3 },
	"inner": { "radius": 0.25 },
	"horns": [
		[0.9192703954197259, 0.7994456236394962],
		[1.2327432174222261, 0.44678869888668316]
	],
	"starTip": [1.161722795605098, 0.6993091516489759],
	"starCircle": { "centre": [1.086981863736732, 0.6328727677659839], "radius": 0.1 },
	"starOuterPoints": [
		[1.161722795605098, 0.6993091516489759],
		[1.0468933260484712, 0.7244855897180278],
		[0.9874648530177397, 0.6230562216546476],
		[1.0655655063418676, 0.5351929866650035],
		[1.173262837670483, 0.5823198891432647]
	]
}
```

`pakistan.test.ts` checks these values to 1e-6 or better and verifies bounds/finiteness. `pakistan-svg.test.ts` compares the rendered final SVG with `static/reference-pakistan.svg` (600×400 px, built straight from this table).

## Ambiguities

- **Inner arc radius in the scan:** the 1947 record is a scanned typewritten page. The fraction before “th the width” has a small overprint/artifact; the geometric construction only forms a crescent with the smaller reading `1/4` (a radius of 1.25 width cannot intersect the outer circle of radius 0.3 centred only 0.103 width away). The construction therefore uses `1/4` and records the reading here.
- **Star circle radius:** the resolution says “drawing a circle 1/10th the width of the flag. The circle surrounds the five points”. This is read as a radius of 1/10 H, matching the standard construction cross-check (a circle of radius 2 units on a 20-unit hoist). The star's inner vertices use the regular pentagram ratio `(3 − √5) / 2 ≈ 0.381966` of the outer radius; the resolution does not state an inner radius, so it is a named constant (`PAKISTAN_STAR_INNER_RATIO`).
- **White portion:** read as a full-height bar whose area is one-quarter of the flag, i.e. width one-quarter of the length (`3/8 H`), leaving a green rectangle `9/8 H` wide.
- **Colours:** the resolution names dark green and white without numerical values; dark green `#01411C` is marked `approximate`, white `#FFFFFF` is stored with source `law`.
- **Provenance:** the source is the Constituent Assembly resolution printed in the official debates, not a later standards document; it is labelled `law` in the metadata.
