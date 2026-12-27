import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { turkeyFlag } from '../flags/turkey';
import { renderFlagSvg } from './svg';

type Pt = [number, number];
type Shape =
	| { kind: 'rect'; x: number; y: number; w: number; h: number; color: string }
	| { kind: 'circle'; cx: number; cy: number; r: number; color: string }
	| { kind: 'poly'; pts: Pt[]; color: string };

const attr = (tag: string, name: string): number => {
	const match = new RegExp(`${name}="([^"]+)"`).exec(tag);
	return match ? Number(match[1]) : 0;
};

const parseReference = (svg: string): Shape[] => {
	const shapes: Shape[] = [];
	for (const match of svg.matchAll(/<(rect|circle|polygon)\b([^>]*)\/?>/g)) {
		const tag = match[0];
		const color = /fill="([^"]+)"/.exec(tag)?.[1] ?? '#000000';
		if (match[1] === 'rect') {
			shapes.push({
				kind: 'rect',
				x: attr(tag, 'x'),
				y: attr(tag, 'y'),
				w: attr(tag, 'width'),
				h: attr(tag, 'height'),
				color
			});
		} else if (match[1] === 'circle') {
			shapes.push({
				kind: 'circle',
				cx: attr(tag, 'cx'),
				cy: attr(tag, 'cy'),
				r: attr(tag, 'r'),
				color
			});
		} else {
			const points = /points="([^"]+)"/.exec(tag)?.[1] ?? '';
			const pts: Pt[] = points
				.trim()
				.split(/\s+/)
				.map((pair) => pair.split(',').map(Number) as Pt);
			shapes.push({ kind: 'poly', pts, color });
		}
	}
	return shapes;
};

const parseOur = (svg: string): Shape[] => {
	const shapes: Shape[] = [];
	for (const match of svg.matchAll(/<path d="([^"]+)" fill="(#[0-9a-fA-F]{6})"/g)) {
		const pts: Pt[] = [...match[1].matchAll(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g)].map((m) => [
			Number(m[1]),
			Number(m[2])
		]);
		shapes.push({ kind: 'poly', pts, color: match[2] });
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

const inside = (x: number, y: number, shape: Shape): boolean => {
	if (shape.kind === 'rect') {
		return x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h;
	}
	if (shape.kind === 'circle') return Math.hypot(x - shape.cx, y - shape.cy) <= shape.r;
	return pointInPoly(x, y, shape.pts);
};

const classify = (x: number, y: number, shapes: Shape[]): string => {
	let color = 'background';
	for (const shape of shapes) if (inside(x, y, shape)) color = shape.color;
	return color;
};

const WIDTH = 600;
const HEIGHT = 400;

describe('SVG export of the finished Turkey flag', () => {
	const referenceSvg = readFileSync(
		new URL('../../../static/reference-turkey.svg', import.meta.url),
		'utf8'
	);
	const reference = parseReference(referenceSvg);
	const oursSvg = renderFlagSvg(turkeyFlag, turkeyFlag.steps.length - 1, 1, {
		box: { minX: 0, minY: 0, maxX: 1.5, maxY: 1 },
		width: WIDTH,
		height: HEIGHT,
		background: '#eeeeee'
	});
	const ours = parseOur(oursSvg);

	it('keeps the independent reference SVG tied to the golden table', () => {
		expect(referenceSvg).toContain('cx="213.3333" cy="200.0000" r="100.0000"');
		expect(referenceSvg).toContain('cx="238.3333" cy="200.0000" r="80.0000"');
		expect(referenceSvg).toContain('width="13.3333"');
	});

	it('has no guides, points or labels in the final state', () => {
		expect(ours.length).toBeGreaterThanOrEqual(5);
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
