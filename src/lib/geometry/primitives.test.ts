import { describe, expect, it } from 'vitest';
import {
	circleCircleIntersections,
	lineCircleIntersections,
	lineLineIntersection,
	offsetPolygon,
	partialPolyline,
	polygonArea,
	sampleArc,
	vec
} from './primitives';

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 9);

describe('line-line intersection', () => {
	it('finds the crossing of two lines', () => {
		const hit = lineLineIntersection(vec(0, 0), vec(1, 1), vec(0, 1), vec(1, 0));
		expect(hit).not.toBeNull();
		close(hit!.x, 0.5);
		close(hit!.y, 0.5);
	});

	it('returns null for parallel lines', () => {
		expect(lineLineIntersection(vec(0, 0), vec(1, 0), vec(0, 1), vec(1, 1))).toBeNull();
	});
});

describe('line-circle intersection', () => {
	it('finds and orders the two crossings', () => {
		const hits = lineCircleIntersections(vec(-2, 0), vec(2, 0), vec(0, 0), 1);
		expect(hits).toHaveLength(2);
		close(hits[0].x, -1);
		close(hits[1].x, 1);
	});

	it('returns one point for a tangent', () => {
		const hits = lineCircleIntersections(vec(-2, 1), vec(2, 1), vec(0, 0), 1);
		expect(hits).toHaveLength(1);
		close(hits[0].y, 1);
	});
});

describe('circle-circle intersection', () => {
	it('finds the two intersections of overlapping circles', () => {
		const hits = circleCircleIntersections(vec(0, 0), 1, vec(1, 0), 1);
		expect(hits).toHaveLength(2);
		close(hits[0].x, 0.5);
		close(Math.abs(hits[0].y), Math.sqrt(3) / 2);
	});

	it('returns nothing for circles that miss', () => {
		expect(circleCircleIntersections(vec(0, 0), 1, vec(5, 0), 1)).toEqual([]);
		expect(circleCircleIntersections(vec(0, 0), 1, vec(0, 0), 1)).toEqual([]);
	});
});

describe('sampling', () => {
	it('samples arc endpoints', () => {
		const points = sampleArc(vec(0, 0), 2, Math.PI, 2 * Math.PI, 4);
		expect(points).toHaveLength(5);
		close(points[0].x, -2);
		close(points[0].y, 0);
		close(points[2].x, 0);
		close(points[2].y, -2);
		close(points[4].x, 2);
		close(points[4].y, 0);
	});

	it('trims a polyline by length', () => {
		const points = partialPolyline([vec(0, 0), vec(2, 0), vec(2, 2)], 0.5);
		expect(points).toHaveLength(3);
		close(points[2].x, 2);
		close(points[2].y, 0);
		expect(partialPolyline([vec(0, 0), vec(1, 0)], 0)).toEqual([vec(0, 0)]);
	});
});

describe('offsetPolygon', () => {
	it('offsets a unit square outward on all sides with mitred corners', () => {
		const square = [vec(0, 0), vec(1, 0), vec(1, 1), vec(0, 1)];
		const out = offsetPolygon(square, 0.1);
		expect(out).toHaveLength(4);
		close(out[0].x, -0.1);
		close(out[0].y, -0.1);
		close(out[2].x, 1.1);
		close(out[2].y, 1.1);
		expect(polygonArea(out)).toBeCloseTo(1.44, 9);
	});
});
