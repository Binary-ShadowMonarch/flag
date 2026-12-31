<h1 align="center">Flag Construction Visualizer</h1>

<p align="center">
  Watch national flags take shape, one geometric construction at a time.
</p>

<p align="center">
  <a href="https://flags.saurabp.com.np/"><strong>Explore the gallery</strong></a> ·
  <a href="https://flags.saurabp.com.np/flags/nepal?step=23">Try Nepal’s border step</a> ·
  <a href="docs/flag-authoring.md">Add a flag</a>
</p>

<p align="center">
  <a href="https://github.com/Binary-ShadowMonarch/flag/actions/workflows/ci.yml"><img src="https://github.com/Binary-ShadowMonarch/flag/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPLv3-34558b" alt="GNU GPL v3"></a>
</p>

[![Nepal at step 23 of 24. The canvas shows the crimson pennants and blue border alongside the step timeline and geometric explanation.](docs/nepal.png)](https://flags.saurabp.com.np/flags/nepal?step=23)

How wide should Nepal’s blue border be? The answer comes from the distance between points **T** and **N** in the moon construction. Open **step 23**, then step back to see where that measurement came from.

The visualizer calculates each point, arc and fill from written specifications. You can follow the explanation, inspect the maths and check the sources behind each construction.

## Explore the flags

| Flag                                                             | Steps | What to look for                                                       |
| ---------------------------------------------------------------- | ----: | ---------------------------------------------------------------------- |
| [🇧🇩 Bangladesh](https://flags.saurabp.com.np/flags/bangladesh)   |     5 | The red disc sits slightly toward the hoist.                           |
| [🇨🇭 Switzerland](https://flags.saurabp.com.np/flags/switzerland) |     5 | A square grid sets the proportions of the cross.                       |
| [🇮🇳 India](https://flags.saurabp.com.np/flags/india)             |     6 | The Ashoka Chakra divides a circle into 24 spokes.                     |
| [🇯🇵 Japan](https://flags.saurabp.com.np/flags/japan)             |     6 | The disc diameter is three fifths of the flag’s height.                |
| [🇺🇸 United States](https://flags.saurabp.com.np/flags/usa)       |     6 | Alternating rows of six and five stars fill the canton.                |
| [🇵🇰 Pakistan](https://flags.saurabp.com.np/flags/pakistan)       |     7 | Two circles form the crescent beside a tilted star.                    |
| [🇹🇷 Türkiye](https://flags.saurabp.com.np/flags/turkey)          |     7 | Compare the crescent’s centres with Pakistan’s.                        |
| [🇳🇵 Nepal](https://flags.saurabp.com.np/flags/nepal)             |    24 | Follow Schedule 1 of the Constitution from the baseline to the border. |

## At the drawing board

- **Inspect a point.** Hover over a point in the explanation to find it on the canvas. Select a construction point on the canvas to revisit the step that defined it.
- **Compare steps.** Drag the timeline or choose a thumbnail. Switch between **Explain**, **Sources** and **Maths** to see how the drawing relates to the specification.
- **Share a step.** Copy a link to the current construction stage. A URL ending in `?step=13` opens directly at step 13.
- **Save the drawing.** Export a PNG of the current view or a self-contained SVG with an optional paper background.

| Shortcut         | Action                       |
| ---------------- | ---------------------------- |
| `Ctrl K` / `⌘ K` | Find a flag or step          |
| `Space`          | Play or pause                |
| `←` / `→`        | Go back or forward one step  |
| `Home` / `End`   | Jump to the beginning or end |

The player respects reduced-motion preferences and uses an SVG fallback when WebGL is unavailable. Appearance settings and completion marks stay in your browser.

## Run locally

Use Node.js 26.15.1+ and pnpm 12.29.0+ within their respective major versions.

```sh
git clone https://github.com/Binary-ShadowMonarch/flag.git
cd flag
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:5173](http://localhost:5173). The app runs entirely in the browser.

<details>
<summary><strong>Tests and production build</strong></summary>

```sh
pnpm exec playwright install chromium
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm check:budgets
pnpm preview
```

Tests cover geometry, playback, exports and comparisons with reference SVGs. The budget check inspects the production build for oversized JavaScript, fonts and unexpected decoder assets.

SvelteKit prerenders the gallery and flag routes into `build/`. For static hosting, serve matching `.html` files for extensionless routes and use `200.html` as the fallback. The [GitHub Actions workflow](.github/workflows/ci.yml) publishes successful builds from `main` using the [deployment configuration](deploy/).

</details>

## How the drawing works

1. [Flag definitions](src/lib/flags/) combine source notes, dimensions and step scripts. The gallery loads metadata first and fetches the full definition when you open a flag.
2. [Geometry helpers](src/lib/geometry/) calculate intersections, offsets and shapes. For example, [Nepal’s construction](src/lib/flags/nepal/construction.ts) starts with a baseline of length one.
3. The [player](src/lib/player/) turns the current step and playback time into a list of drawing instructions.
4. The [Three.js and Threlte renderer](src/lib/render/) and [SVG exporter](src/lib/export/) read those same instructions, keeping the interactive view and vector output consistent.

## Contribute a flag

Start with the [flag authoring guide](docs/flag-authoring.md). Include the sources for the construction, explain any approximations and add tests for the geometry. The [registry](src/lib/flags/registry.ts) discovers flag folders automatically.

## License

[GNU General Public License v3.0](LICENSE)
