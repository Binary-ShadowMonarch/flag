import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pakistanFlag } from '../flags/pakistan';
import { renderFlagSvg } from './svg';

type Pt = [number, number];
type Shape = { pts: Pt[]; color: string };

const parsePaths = (svg: string): Shape[] => {
	const shapes: Shape[] = [];
	for (const match of svg.matchAll(/<path d="([^"]+)" fill="(#[0-9a-fA-F]{6})"/g)) {
		const pts: Pt[] = [...match[1].matchAll(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g)].map((m) => [
			Number(m[1]),
			Number(m[2])
		]);
		shapes.push({ pts, color: match[2] });
	}
	return shapes;
};

const parsePolygons = (svg: string): Shape[] => {
	const shapes: Shape[] = [];
	for (const match of svg.matchAll(/<polygon points="([^"]+)" fill="([^"]+)"/g)) {
		const pts: Pt[] = match[1]
			.trim()
			.split(/\s+/)
			.map((pair) => pair.split(',').map(Number) as Pt);
		shapes.push({ pts, color: match[2] });
	}
	return shapes;
};

const parseRects = (svg: string): Shape[] => {
	const shapes: Shape[] = [];
	for (const match of svg.matchAll(/<rect\b([^>]*)\/?>/g)) {
		const tag = match[0];
		const num = (name: string) => Number(new RegExp(`${name}="([^"]+)"`).exec(tag)?.[1] ?? 0);
		const color = /fill="([^"]+)"/.exec(tag)?.[1] ?? '#000000';
		const x = num('x');
		const y = num('y');
		const w = num('width');
		const h = num('height');
		shapes.push({
			pts: [
				[x, y],
				[x + w, y],
				[x + w, y + h],
				[x, y + h]
			],
			color
		});
	}
	return shapes;
};

const pointInPoly = (x: number, y: number, pts: Pt[]): boolean => {
	let inside = false;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
		const [xi, yi] = pts[i];
		const [xj, yj] = pts[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
	}
	return inside;
};

const classify = (x: number, y: number, shapes: Shape[]): string => {
	let color = 'background';
	for (const shape of shapes) if (pointInPoly(x, y, shape.pts)) color = shape.color;
	return color;
};

const WIDTH = 600;
const HEIGHT = 400;

describe('SVG export of the finished Pakistan flag', () => {
	const referenceSvg = readFileSync(
		new URL('../../../static/reference-pakistan.svg', import.meta.url),
		'utf8'
	);
	const reference = [...parseRects(referenceSvg), ...parsePolygons(referenceSvg)];
	const oursSvg = renderFlagSvg(pakistanFlag, pakistanFlag.steps.length - 1, 1, {
		box: { minX: 0, minY: 0, maxX: 1.5, maxY: 1 },
		width: WIDTH,
		height: HEIGHT,
		background: '#eeeeee'
	});
	const ours = parsePaths(oursSvg);

	it('keeps the independent reference SVG tied to the golden table', () => {
		expect(referenceSvg).toContain('x="150.000"');
		expect(referenceSvg).toContain('width="450.000"');
		expect(referenceSvg).toContain('fill="#01411C"');
	});

	it('has no guides, points or labels in the final state', () => {
		expect(ours).toHaveLength(4);
		expect(oursSvg).not.toContain('<circle');
		expect(oursSvg).not.toContain('<text');
		expect(oursSvg).not.toContain('fill="none"');
	});

	it('paints the same flag as the independent reference SVG', () => {
		let mismatches = 0;
		let samples = 0;
		const step = 3;
		for (let y = step / 2; y < HEIGHT; y += step) {
			for (let x = step / 2; x < WIDTH; x += step) {
				const expected = classify(x, y, reference);
				const actual = classify(x, y, ours);
				if (actual !== expected) mismatches++;
				samples++;
			}
		}
		expect(samples).toBeGreaterThan(20_000);
		expect(mismatches / samples).toBeLessThan(0.002);
	});
});
