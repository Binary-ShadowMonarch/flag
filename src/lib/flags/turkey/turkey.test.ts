import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { TURKEY_PALETTE, turkeyConstruction, turkeyFlag } from './index';

const close = (actual: number, expected: number, tolerance = 1e-6) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
};

describe('Turkey construction golden values', () => {
	it('matches the 3:2 field, hem, crescent circles and star circle', () => {
		const tc = turkeyConstruction;
		close(tc.length, 1.5);
		close(tc.hem, 1 / 30);
		close(tc.outer.c.x, 0.533333);
		close(tc.outer.c.y, 0.5);
		close(tc.outer.r, 0.25);
		close(tc.inner.c.x, 0.595833);
		close(tc.inner.c.y, 0.5);
		close(tc.inner.r, 0.2);
		close(tc.hornLineX, 0.744583);
		close(tc.horns[0].y, 0.366308);
		close(tc.horns[1].y, 0.633692);
		close(tc.starCircle.c.x, 0.854167);
		close(tc.starCircle.c.y, 0.5);
		close(tc.starCircle.r, 0.125);
	});

	it('checks the law table cross-constraints', () => {
		const tc = turkeyConstruction;
		close(tc.hornLineX - (tc.inner.c.x - tc.inner.r), 279 / 800);
		const starLeft = tc.starCircle.c.x - tc.starCircle.r;
		close(starLeft, 0.729167);
		close(tc.hornLineX - starLeft, 0.015417);
	});

	it('places the five star points with one facing the hoist', () => {
		const expected = [
			[0.729167, 0.5],
			[0.81554, 0.38112],
			[0.95529, 0.42653],
			[0.95529, 0.57347],
			[0.81554, 0.61888]
		];
		const outer = turkeyConstruction.starPoints.filter((_, index) => index % 2 === 0);
		expect(outer).toHaveLength(5);
		outer.forEach((point, index) => {
			close(point.x, expected[index][0], 1e-5);
			close(point.y, expected[index][1], 1e-5);
		});
	});

	it('derives the ratio and keeps final shapes inside bounds and finite', () => {
		const tc = turkeyConstruction;
		close(tc.length / tc.height, turkeyFlag.meta.ratio.w / turkeyFlag.meta.ratio.h);
		const bounds = tc.bounds;
		close(bounds.maxX - bounds.minX, tc.length);
		close(bounds.maxY - bounds.minY, tc.height);
		const finalDisplay = frame(turkeyFlag, turkeyFlag.steps.length - 1, 1);
		expect(finalDisplay.length).toBe(5);
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of finalDisplay) {
			expect(item.shape.kind).toBe('fill');
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(turkeyFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(turkeyFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(turkeyFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(turkeyFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(turkeyFlag.bounds.maxY + 1e-6);
	});
});

describe('Turkey palette', () => {
	it('marks the red hex approximate and white as named in law', () => {
		expect(TURKEY_PALETTE.red.hex).toBe('#E30A17');
		expect(TURKEY_PALETTE.red.source).toBe('approximate');
		expect(TURKEY_PALETTE.white.hex).toBe('#FFFFFF');
		expect(TURKEY_PALETTE.white.source).toBe('law');
	});
});
