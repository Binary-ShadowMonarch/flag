# Bangladesh

## Primary source

- **People’s Republic of Bangladesh Flag Rules, 1972** (Cabinet Division, Government of the People’s Republic of Bangladesh; revised up to December 2022), rule 3.
- Government PDF: <https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-cabinet/2024/12/46535d5fc16448cbac818989258f4562.pdf>
- The Rules are made under the Bangladesh National Anthem, Flag and Emblem Order, 1972 (President’s Order No. 130 of 1972), article 5, on the Bangladesh Laws site: <https://bdlaws.minlaw.gov.bd/act-details-418.html>

The quoted text in `steps.ts` is copied from rule 3 of the Flag Rules:

- Rule 3: “The ‘National Flag’ will be in bottle green and rectangular in size in the proportion of length to width 10 : 6 bearing a red circle on the body of the green. The red circle will have a radius of one-fifth of the length of the flag. Its centre will be placed on the intersecting point of the perpendicular drawn from the nine-twentieth part of the length of the flag and the horizontal line drawn through the middle of its width.”
- Rule 3, colour clause: “The green base of the flag will be of Procion Brilliant Green H-2RS 50 parts per 1000.” / “The red circular part will be of Procion Brilliant Orange H-2RS 60 parts per 1000.”

## Clauses and how they are read

| Step | Source               | Reading                                                             |
| ---- | -------------------- | ------------------------------------------------------------------- |
| 1    | Rule 3, 10 : 6       | With height H = 1, length L = 10/6 H = 1.666667 H.                  |
| 2    | Rule 3, centre       | Centre = (9/20 L, H/2) = (0.75 H, 0.5 H), origin bottom-left, y up. |
| 3    | Rule 3, radius       | Radius = L/5 = 1/3 H = 0.333333 H; diameter = 2/5 L = 2/3 H.        |
| 4    | Rule 3, green colour | Green field; dye named, hex approximate `#006A4E`.                  |
| 5    | Rule 3, red colour   | Red circle; dye named, hex approximate `#F42A41`.                   |
| 6    | Explainer            | Finished state; no extra geometry.                                  |

## Golden table

Independent computation with H = 1, origin bottom-left, y up:

```json
{
	"length": 1.666666667,
	"height": 1,
	"radius": 0.333333333,
	"centre": [0.75, 0.5],
	"ratio": "10:6"
}
```

`bangladesh.test.ts` checks these values to 1e-6. `bangladesh-svg.test.ts` compares the rendered final SVG with `static/reference-bangladesh.svg` (500×300 px; green field; red circle at cx 225, cy 150, r 100).

## Ambiguities

- The Rules describe colours as Procion dye formulations, not RGB/hex values. The palette hex values are approximate and marked `source: 'approximate'`; the finale shows this.
- The phrase “size of the white portion” is not used here; rule 3 gives the circle geometry directly. The 10 : 6 ratio is read as length : width, as written.
- The flag page meta records `adopted: '1972'` because the Rules were issued in 1972 and do not carry a single adoption day in the quoted clause.
