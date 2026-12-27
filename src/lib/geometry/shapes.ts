import { polar, type Box, type PathCommand, type Vec2, vec } from './primitives';

const TAU = Math.PI * 2;

/** Vertices of a regular polygon. `rotation` is measured counter-clockwise from +x. */
export const regularPolygon = (
	centre: Vec2,
	radius: number,
	sides: number,
	rotation = 0
): Vec2[] => {
	const count = Math.max(3, Math.floor(sides));
	const points: Vec2[] = [];
	for (let i = 0; i < count; i++) {
		points.push(polar(centre, radius, rotation + (i * TAU) / count));
	}
	return points;
};

/**
 * Alternating outer and inner vertices of a star polygon. `rotation` places
 * the first outer point counter-clockwise from +x.
 */
export const starPolygon = (
	centre: Vec2,
	outerR: number,
	innerR: number,
	points: number,
	rotation = 0
): Vec2[] => {
	const count = Math.max(2, Math.floor(points));
	const vertices: Vec2[] = [];
	for (let i = 0; i < count; i++) {
		const outer = rotation + (i * TAU) / count;
		const inner = outer + Math.PI / count;
		vertices.push(polar(centre, outerR, outer));
		vertices.push(polar(centre, innerR, inner));
	}
	return vertices;
};

/** Closed path for a polygon. */
export const polygonPath = (points: Vec2[]): PathCommand[] => {
	if (points.length === 0) return [];
	return [
		{ op: 'M', p: points[0] },
		...points.slice(1).map((p): PathCommand => ({ op: 'L', p })),
		{ op: 'Z' }
	];
};

/** Axis-aligned rectangle starting at the lower-left corner. */
export const rectPath = (x: number, y: number, width: number, height: number): PathCommand[] => [
	{ op: 'M', p: vec(x, y) },
	{ op: 'L', p: vec(x + width, y) },
	{ op: 'L', p: vec(x + width, y + height) },
	{ op: 'L', p: vec(x, y + height) },
	{ op: 'Z' }
];

/** Closed circular path made from two semicircular arcs. */
export const circlePath = (center: Vec2, radius: number): PathCommand[] => [
	{ op: 'M', p: polar(center, radius, 0) },
	{ op: 'A', c: center, r: radius, from: 0, to: Math.PI },
	{ op: 'A', c: center, r: radius, from: Math.PI, to: Math.PI * 2 },
	{ op: 'Z' }
];

/**
 * Split a box into equal stripes. `horizontal` stripes run left-to-right and
 * are returned bottom-to-top; `vertical` stripes run top-to-bottom and are
 * returned left-to-right.
 */
export const stripes = (
	count: number,
	box: Box,
	orientation: 'horizontal' | 'vertical' = 'horizontal'
): PathCommand[][] => {
	const n = Math.max(1, Math.floor(count));
	const width = box.maxX - box.minX;
	const height = box.maxY - box.minY;
	const result: PathCommand[][] = [];
	if (orientation === 'horizontal') {
		const band = height / n;
		for (let i = 0; i < n; i++) {
			result.push(rectPath(box.minX, box.minY + i * band, width, band));
		}
	} else {
		const band = width / n;
		for (let i = 0; i < n; i++) {
			result.push(rectPath(box.minX + i * band, box.minY, band, height));
		}
	}
	return result;
};
