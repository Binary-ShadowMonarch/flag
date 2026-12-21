import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { renderFlagSvg } from './svg';

type Pt = [number, number];
type Region = 'background' | 'blue' | 'crimson' | 'white';

type Poly = { color: Region; pts: Pt[]; bbox: [number, number, number, number] };

const hexToRegion = (hex: string): Region => {
	const clean = hex.replace('#', '').toLowerCase();
	const full =
		clean.length === 3
			? clean
					.split('')
					.map((c) => c + c)
					.join('')
			: clean;
	if (full === '003893') return 'blue';
	if (full === 'dc143c') return 'crimson';
	if (full === 'ffffff') return 'white';
	return 'background';
};

const bboxOf = (pts: Pt[]): [number, number, number, number] => [
	Math.min(...pts.map((p) => p[0])),
	Math.min(...pts.map((p) => p[1])),
	Math.max(...pts.map((p) => p[0])),
	Math.max(...pts.map((p) => p[1]))
];

const parseReference = (svg: string): Poly[] => {
	const polys: Poly[] = [];
	for (const match of svg.matchAll(/<polygon[^>]*fill="([^"]+)"[^>]*points="([^"]+)"/g)) {
		const color = hexToRegion(match[1]);
		const pts: Pt[] = match[2]
			.trim()
			.split(/\s+/)
			.map((pair) => pair.split(',').map(Number) as Pt);
		polys.push({ color, pts, bbox: bboxOf(pts) });
	}
	return polys;
};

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

const classify = (x: number, y: number, polys: Poly[]): Region => {
	const hits = { background: true, blue: false, crimson: false, white: false };
	for (const poly of polys) {
		if (poly.color === 'background') continue;
		if (pointInPoly(x, y, poly)) hits[poly.color] = true;
	}
	if (hits.white) return 'white';
	if (hits.crimson) return 'crimson';
	if (hits.blue) return 'blue';
	return 'background';
};

const REFERENCE_BOX = { minX: -0.1, minY: -0.15, maxX: 1.2, maxY: 1.45 };

describe('SVG export of the finished flag', () => {
	const referenceSvg = readFileSync(
		new URL('../../../static/reference-flag.svg', import.meta.url),
		'utf8'
	);
	const reference = parseReference(referenceSvg);
	const oursSvg = renderFlagSvg(nepalFlag, nepalFlag.steps.length - 1, 1, {
		box: REFERENCE_BOX,
		width: 780,
		height: 960,
		background: '#eeeeee'
	});
	const ours = parseOurFills(oursSvg);

	it('has no guides, points or labels in the final state', () => {
		expect(reference.length).toBe(5);
		expect(oursSvg).not.toContain('<circle');
		expect(oursSvg).not.toContain('<text');
		expect(oursSvg).not.toContain('fill="none"');
		expect(ours.every((p) => p.color !== 'background')).toBe(true);
	});

	it('matches the reference border and crimson body vertices', () => {
		for (const color of ['blue', 'crimson'] as const) {
			const ref = reference.find((p) => p.color === color)!;
			const mine = ours.find((p) => p.color === color)!;
			expect(mine.pts.length).toBe(ref.pts.length);
			for (const [x, y] of ref.pts) {
				const nearest = Math.min(...mine.pts.map(([mx, my]) => Math.hypot(mx - x, my - y)));
				expect(nearest).toBeLessThan(0.02);
			}
		}
	});

	it('paints the same regions as reference-flag.svg across the whole canvas', () => {
		const counts = { reference: {} as Record<Region, number>, ours: {} as Record<Region, number> };
		let mismatches = 0;
		let samples = 0;
		const step = 2;
		for (let y = step / 2; y < 960; y += step) {
			for (let x = step / 2; x < 780; x += step) {
				const a = classify(x, y, reference);
				const b = classify(x, y, ours);
				counts.reference[a] = (counts.reference[a] ?? 0) + 1;
				counts.ours[b] = (counts.ours[b] ?? 0) + 1;
				if (a !== b) mismatches++;
				samples++;
			}
		}
		expect(samples).toBeGreaterThan(100_000);
		// Boundaries may land on a sample point and round by 0.01px; all real
		// differences in shape would show up as thousands of mismatched samples.
		expect(mismatches / samples).toBeLessThan(0.0005);
		for (const region of ['blue', 'crimson', 'white'] as const) {
			const diff = Math.abs((counts.reference[region] ?? 0) - (counts.ours[region] ?? 0));
			expect(diff / samples).toBeLessThan(0.001);
		}
	});
});
