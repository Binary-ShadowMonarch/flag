# Türkiye (Turkey)

## Primary sources

- **Türk Bayrağı Kanunu (Turkish Flag Law), Kanun No. 2893**, adopted 22 September 1983, published in the Resmî Gazete on 24 September 1983 (No. 18171), article 2 and the attached table (ekli cetvel).
  - Official consolidated PDF: <https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2893.pdf>
  - TBMM gazette scan: <https://www.tbmm.gov.tr/tutanaklar/KANUNLAR_KARARLAR/kanuntbmmc066/kanundmc066/kanundmc06602893.pdf>
- **Türk Bayrağı Tüzüğü (Turkish Flag Regulation), Bakanlar Kurulu Kararı 85/9034**, published 17 March 1985 (Resmî Gazete No. 18697), articles 2 and 4.
  - Official PDF: <https://www.mevzuat.gov.tr/MevzuatMetin/2.5.859034.pdf>

The quoted text in `steps.ts` is copied from article 2 and the attached table of Law No. 2893 and from articles 2 and 4 of the Regulation.

## Clauses and how they are read

| Step | Source                            | Reading                                                                                                                      |
| ---- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1    | Law art. 2, table G/L             | Hoist width G = 1, length L = 3/2 G = 1.5 G.                                                                                 |
| 2    | Table M; Regulation art. 4(H)     | White hem at hoist M = 1/30 G = 0.033333 G.                                                                                  |
| 3    | Table A/B; Regulation art. 4(D)   | Outer circle centre x = M + A = 1/30 + 1/2 = 16/30 G = 0.533333 G; radius B/2 = 1/4 G = 0.25 G.                              |
| 4    | Table C/D; Regulation art. 4(C,E) | Inner circle centre x = outer x + 1/16 G = 0.595833 G; radius D/2 = 1/5 G = 0.2 G. Horn line is the circles' radical line.   |
| 5    | Table E/F; Regulation art. 4(G)   | Star circle radius F/2 = 1/8 G = 0.125 G. Star left point x = inner x − inner r + 1/3 G = 0.729167 G; centre x = 0.854167 G. |
| 6    | Regulation art. 4(G)              | Star from every second point of a circle divided into five equal parts; outer radius R = 1/8 G, inner radius R(3−√5)/2.      |
| 7    | Law art. 2; Regulation art. 2     | Red field, white crescent and star, white hem; colour names only, so the red hex is approximate.                             |

## Golden table

Independent computation with G = 1, origin bottom-left, y up:

```json
{
	"length": 1.5,
	"hem": 0.033333333,
	"outer": { "centre": [0.533333333, 0.5], "radius": 0.25 },
	"inner": { "centre": [0.595833333, 0.5], "radius": 0.2 },
	"hornLineX": 0.744583333,
	"hornY": [0.3663079, 0.6336921],
	"starCircle": { "centre": [0.854166667, 0.5], "radius": 0.125 },
	"starOuterPoints": [
		[0.729166667, 0.5],
		[0.815539978, 0.381118049],
		[0.955290424, 0.426530021],
		[0.955290424, 0.573469979],
		[0.815539978, 0.618881951]
	]
}
```

Cross-checks from the plan:

- Distance from the left edge of the inner circle to the horn line: `0.744583333 − (0.595833333 − 0.2) = 0.34875 = 279/800`.
- The star's left point passes the horn line by `0.744583333 − 0.729166667 = 0.015416667`.

`turkey.test.ts` checks these values and the final bounds; `turkey-svg.test.ts` compares the rendered final SVG with `static/reference-turkey.svg` (600×400 px, built from the golden table).

## Ambiguities

- The star circle's placement is derived from the Regulation wording: the left star point is 1/3 G to the fly side of the point where the inner circle meets the axis on the hoist side, giving x = 0.729167 G. This reproduces the plan's golden values and the 279/800 and 0.015417 cross-checks.
- The Regulation describes the star by taking every second point of a circle divided into five parts. The inner vertices are the chord intersections of that regular pentagram, so the inner radius is R × (3 − √5)/2 ≈ 0.381966 R; this ratio is a named constant (`TURKEY_STAR_INNER_RATIO`).
- The Law names the red and white colours without numerical values. The red `#E30A17` is marked `approximate`; white `#FFFFFF` is stored with source `law`.
- The Regulation's `uçkurluk` is the white hem along the hoist; it is drawn as part of the finished flag as required by the Law's table (M = 1/30 G).
