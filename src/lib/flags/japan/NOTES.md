# Japan (Hinomaru)

## Primary source

- **Act on National Flag and Anthem (国旗及び国歌に関する法律), Act No. 127 of 1999**, promulgated 13 August 1999.
- e-Gov Law Search: <https://laws.e-gov.go.jp/law/411AC0000000127>
- Machine-readable copy used for the quoted text: e-Gov Law API v2, `https://laws.e-gov.go.jp/api/2/law_data/411AC0000000127`.

The quoted Japanese text in `steps.ts` is copied from the e-Gov record of the Act:

- Article 1: 国旗は、日章旗とする。／日章旗の制式は、別記第一のとおりとする。
- Schedule (別記第一), item 1 寸法の割合及び日章の位置:
  - 縦　横の三分の二
  - 日章　直径　縦の五分の三
  - 中心　旗の中心
- Schedule (別記第一), item 2 彩色:
  - 地　白色
  - 日章　紅色

## Clauses and how they are read

| Step | Legal item                              | Reading                                                                                 |
| ---- | --------------------------------------- | --------------------------------------------------------------------------------------- |
| 1    | Schedule item 1, 縦 横の三分の二        | With height H = 1, width = 3/2 H = 1.5 H; the flag is 3:2 (width:height).               |
| 2    | Schedule item 1, 日章 中心 旗の中心     | The sun's centre is the flag's centre: (W/2, H/2) = (3/4 H, 1/2 H) in y-up coordinates. |
| 3    | Schedule item 2, 地 白色                | The field is white.                                                                     |
| 4    | Schedule item 1, 日章 直径 縦の五分の三 | Disc diameter = 3/5 H = 0.6 H, so radius = 3/10 H = 0.3 H.                              |
| 5    | Schedule item 2, 日章 紅色              | The sun disc is red.                                                                    |
| 6    | Explainers                              | Finished state; no extra geometry is introduced.                                        |

The Act does not give a numerical colour value for 紅色; it only names the colour. The red hex `#BC002D` is marked `approximate`, following the phase-two plan. White is named explicitly by the Schedule (`白色`) and is stored as `#FFFFFF` with source `law`.

## Golden table

Independent script (`/tmp/opencode/compute-japan.mjs`), H = 1, origin bottom-left, y up:

```json
{
	"width": "1.500000000",
	"height": "1.000000000",
	"discDiameter": "0.600000000",
	"discRadius": "0.300000000",
	"centreX": "0.750000000",
	"centreY": "0.500000000",
	"corners": { "A": [0, 0], "B": [1.5, 0], "C": [1.5, 1], "D": [0, 1] },
	"check": {
		"widthTimesTwoThirds": 1,
		"diameterOverHeight": 0.6,
		"centreIsFlagCentre": true
	}
}
```

`japan.test.ts` checks these values to 1e-6 and derives them from the ratios in `construction.ts`. `japan-svg.test.ts` compares the rendered final SVG region-by-region with the independent fixture `static/reference-japan.svg`, which was built directly from the golden table (600×400 px, white field, red circle at cx 300, cy 200, r 120).

## Ambiguities

- The law has no construction steps or compass instructions; the six steps simply expand the five Schedule cells in reading order and add a final explainer. No geometry is invented beyond the Schedule.
- The red hex is only approximate, as the Act supplies no colour numbers.
