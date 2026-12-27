import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bangladeshFlag } from '../flags/bangladesh';
import { renderFlagSvg } from './svg';

type Pt = [number, number];
type Region = 'background' | 'green' | 'red';
type Poly = { color: Region; pts: Pt[]; bbox: [number, number, number, number] };

const hexToRegion = (hex: string): Region => {
	const full = hex.replace('#', '').toLowerCase();
	if (full === '006a4e') return 'green';
	if (full === 'f42a41') return 'red';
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
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
	}
	return inside;
};

const BOX = { minX: 0, minY: 0, maxX: 5 / 3, maxY: 1 };
const WIDTH = 500;
const HEIGHT = 300;

describe('SVG export of the finished Bangladesh flag', () => {
	const referenceSvg = readFileSync(
		new URL('../../../static/reference-bangladesh.svg', import.meta.url),
		'utf8'
	);
	const oursSvg = renderFlagSvg(bangladeshFlag, bangladeshFlag.steps.length - 1, 1, {
		box: BOX,
		width: WIDTH,
		height: HEIGHT,
		background: '#eeeeee'
	});
	const ours = parseOurFills(oursSvg);

	it('keeps the independent reference SVG tied to the golden table', () => {
		expect(referenceSvg).toContain('<rect width="500" height="300" fill="#006A4E"/>');
		expect(referenceSvg).toContain('<circle cx="225" cy="150" r="100" fill="#F42A41"/>');
	});

	it('has no guides, points or labels in the final state', () => {
		expect(ours).toHaveLength(2);
		expect(oursSvg).not.toContain('<circle');
		expect(oursSvg).not.toContain('<text');
		expect(oursSvg).not.toContain('fill="none"');
	});

	it('paints the same circle and field as the reference SVG', () => {
		const red = ours.find((poly) => poly.color === 'red')!;
		const green = ours.find((poly) => poly.color === 'green')!;
		expect(red.bbox[0]).toBeCloseTo(125, 0);
		expect(red.bbox[1]).toBeCloseTo(50, 0);
		expect(red.bbox[2]).toBeCloseTo(325, 0);
		expect(red.bbox[3]).toBeCloseTo(250, 0);
		expect(green.bbox).toEqual([0, 0, WIDTH, HEIGHT]);

		let mismatches = 0;
		let samples = 0;
		const step = 2;
		for (let y = step / 2; y < HEIGHT; y += step) {
			for (let x = step / 2; x < WIDTH; x += step) {
				const inRed = Math.hypot(x - 225, y - 150) <= 100;
				const expected: Region = inRed ? 'red' : 'green';
				const actual: Region = pointInPoly(x, y, red)
					? 'red'
					: pointInPoly(x, y, green)
						? 'green'
						: 'background';
				if (actual !== expected) mismatches++;
				samples++;
			}
		}
		expect(samples).toBeGreaterThan(30_000);
		expect(mismatches / samples).toBeLessThan(0.001);
	});
});
