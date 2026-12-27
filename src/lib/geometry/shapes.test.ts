import { describe, expect, it } from 'vitest';
import { samplePath, vec } from './primitives';
import { circlePath, polygonPath, rectPath, regularPolygon, starPolygon, stripes } from './shapes';

describe('shape helpers', () => {
	it('builds a regular polygon on a circle', () => {
		const triangle = regularPolygon(vec(0, 0), 1, 3, Math.PI / 2);
		expect(triangle).toHaveLength(3);
		for (const point of triangle) expect(Math.hypot(point.x, point.y)).toBeCloseTo(1, 9);
		expect(triangle[0].y).toBeCloseTo(1, 9);
	});

	it('builds an alternating star polygon', () => {
		const star = starPolygon(vec(0, 0), 2, 1, 5, Math.PI / 2);
		expect(star).toHaveLength(10);
		expect(Math.hypot(star[0].x, star[0].y)).toBeCloseTo(2, 9);
		expect(Math.hypot(star[1].x, star[1].y)).toBeCloseTo(1, 9);
	});

	it('builds rectangle, circle and polygon paths', () => {
		const rect = samplePath(rectPath(1, 2, 3, 4));
		expect(rect).toHaveLength(4);
		expect(rect[0]).toEqual(vec(1, 2));
		expect(rect[2]).toEqual(vec(4, 6));

		const circle = samplePath(circlePath(vec(0, 0), 2));
		expect(circle.length).toBeGreaterThan(20);
		for (const point of circle) expect(Math.hypot(point.x, point.y)).toBeCloseTo(2, 6);

		const poly = samplePath(polygonPath([vec(0, 0), vec(1, 0), vec(0, 1)]));
		expect(poly).toHaveLength(3);
	});

	it('splits a box into equal horizontal and vertical stripes', () => {
		const box = { minX: 0, minY: 0, maxX: 6, maxY: 4 };
		const horizontal = stripes(4, box, 'horizontal');
		expect(horizontal).toHaveLength(4);
		const first = samplePath(horizontal[0]);
		expect(first[0]).toEqual(vec(0, 0));
		expect(first[2]).toEqual(vec(6, 1));

		const vertical = stripes(3, box, 'vertical');
		expect(vertical).toHaveLength(3);
		const second = samplePath(vertical[1]);
		expect(second[0]).toEqual(vec(2, 0));
		expect(second[2]).toEqual(vec(4, 4));
	});
});
