import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { japanFlag } from '../flags/japan';
import { renderFlagSvg } from './svg';

type Pt = [number, number];
type Region = 'background' | 'red' | 'white';
type Poly = { color: Region; pts: Pt[]; bbox: [number, number, number, number] };

const hexToRegion = (hex: string): Region => {
	const full = hex.replace('#', '').toLowerCase();
	if (full === 'ffffff') return 'white';
	if (full === 'bc002d') return 'red';
	return 'background';
};

const bboxOf = (pts: Pt[]): [number, number, number, number] => [
	Math.min(...pts.map((p) => p[0])),
	Math.min(...pts.map((p) => p[1])),
	Math.max(...pts.map((p) => p[0])),
	Math.max(...pts.map((p) => p[1]))
];

const parseOurFills = (svg: string): Poly[] => {
	const polys: Poly[] = [];
	for (const match of svg.matchAll(/<path d="([^"]+)" fill="(#[0-9a-fA-F]{6})"/g)) {
		const pts: Pt[] = [...match[1].matchAll(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g)].map((m) => [
			Number(m[1]),
			Number(m[2])
		]);
		polys.push({ color: hexToRegion(match[2]), pts, bbox: bboxOf(pts) });
	}
	return polys;
};

const pointInPoly = (x: number, y: number, poly: Poly): boolean => {
	const [minX, minY, maxX, maxY] = poly.bbox;
	if (x < minX || x > maxX || y < minY || y > maxY) return false;
	const pts = poly.pts;
	let inside = false;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
		const [xi, yi] = pts[i];
		const [xj, yj] = pts[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
			inside = !inside;
		}
	}
	return inside;
};

const BOX = { minX: 0, minY: 0, maxX: 1.5, maxY: 1 };
const WIDTH = 600;
const HEIGHT = 400;

describe('SVG export of the finished Japan flag', () => {
	const referenceSvg = readFileSync(
		new URL('../../../static/reference-japan.svg', import.meta.url),
		'utf8'
	);
	const oursSvg = renderFlagSvg(japanFlag, japanFlag.steps.length - 1, 1, {
		box: BOX,
		width: WIDTH,
		height: HEIGHT,
		background: '#eeeeee'
	});
	const ours = parseOurFills(oursSvg);

	it('keeps the independent reference SVG tied to the golden table', () => {
		expect(referenceSvg).toContain('<rect width="600" height="400" fill="#FFFFFF"/>');
		expect(referenceSvg).toContain('<circle cx="300" cy="200" r="120" fill="#BC002D"/>');
	});

	it('has no guides, points or labels in the final state', () => {
		expect(ours).toHaveLength(2);
		expect(oursSvg).not.toContain('<circle');
		expect(oursSvg).not.toContain('<text');
		expect(oursSvg).not.toContain('fill="none"');
	});

	it('paints the same circle and field as the reference SVG', () => {
		const red = ours.find((poly) => poly.color === 'red')!;
		const white = ours.find((poly) => poly.color === 'white')!;
		expect(red.bbox[0]).toBeCloseTo(180, -1);
		expect(red.bbox[1]).toBeCloseTo(80, -1);
		expect(red.bbox[2]).toBeCloseTo(420, -1);
		expect(red.bbox[3]).toBeCloseTo(320, -1);
		expect(white.bbox).toEqual([0, 0, WIDTH, HEIGHT]);

		const cx = 300;
		const cy = 200;
		const r = 120;
		let mismatches = 0;
		let samples = 0;
		const step = 2;
		for (let y = step / 2; y < HEIGHT; y += step) {
			for (let x = step / 2; x < WIDTH; x += step) {
				const inRed = Math.hypot(x - cx, y - cy) <= r;
				const expected: Region = inRed ? 'red' : 'white';
				const actual: Region = pointInPoly(x, y, red)
					? 'red'
					: pointInPoly(x, y, white)
						? 'white'
						: 'background';
				if (actual !== expected) mismatches++;
				samples++;
			}
		}
		expect(samples).toBeGreaterThan(50_000);
		expect(mismatches / samples).toBeLessThan(0.001);
	});
});
