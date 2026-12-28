import { partialPolyline, sampleArc, sampleCircle, type Vec2 } from '../geometry/primitives';
import type { Shape } from '../flags/types';

export type StrokeShape = Extract<Shape, { kind: 'segment' | 'arc' | 'circle' | 'dimension' }>;

export const STROKE_Z = 0.04;
export const POINT_Z = 0.05;
export const LABEL_Z = 0.06;

export const STROKE_ORDER = 40;
export const POINT_ORDER = 50;
export const LABEL_ORDER = 60;

export type DimensionShape = Extract<Shape, { kind: 'dimension' }>;

export type DimensionLayout = {
	/** Extension line, dimension line and opposite extension as one bracket. */
	points: Vec2[];
	labelAt: Vec2;
};

export const dimensionLayout = (shape: DimensionShape): DimensionLayout => {
	const dx = shape.b.x - shape.a.x;
	const dy = shape.b.y - shape.a.y;
	const length = Math.hypot(dx, dy);
	if (length < 1e-9) {
		return { points: [shape.a, shape.b], labelAt: { ...shape.a } };
	}
	const nx = -dy / length;
	const ny = dx / length;
	const offsetX = nx * shape.offset;
	const offsetY = ny * shape.offset;
	const a2 = { x: shape.a.x + offsetX, y: shape.a.y + offsetY };
	const b2 = { x: shape.b.x + offsetX, y: shape.b.y + offsetY };
	const side = shape.offset >= 0 ? 1 : -1;
	const gap = 0.028;
	return {
		points: [shape.a, a2, b2, shape.b],
		labelAt: {
			x: (a2.x + b2.x) / 2 + nx * side * gap,
			y: (a2.y + b2.y) / 2 + ny * side * gap
		}
	};
};

export const strokePolyline = (shape: StrokeShape, progress: number): Vec2[] => {
	let points: Vec2[];
	if (shape.kind === 'segment') {
		points = [shape.a, shape.b];
	} else if (shape.kind === 'arc') {
		points = sampleArc(shape.c, shape.r, shape.from, shape.to);
	} else if (shape.kind === 'circle') {
		points = sampleCircle(shape.c, shape.r);
	} else {
		points = dimensionLayout(shape).points;
	}
	if (progress >= 1) return points;
	return partialPolyline(points, progress);
};

export const flattenPoints = (points: Vec2[]): number[] => {
	const flat: number[] = [];
	for (const p of points) flat.push(p.x, p.y, 0);
	return flat;
};

/** Convert a fill layer order into a z offset that stays below strokes. */
export const fillLayer = (layer?: number): { renderOrder: number; z: number } => {
	const order = layer ?? 20;
	return {
		// Keep every fill below strokes, points and labels even when a flag has
		// dozens of stacked/ordered fills (for example stripes and stars).
		renderOrder: order - 100,
		z: Math.min(0.039, Math.max(0.001, order * 0.001))
	};
};

export const pointRadius = (pixelToWorld: number): number => 4.6 * pixelToWorld;

export const LABEL_PIXELS = 14;
export const LABEL_FONT_PX = 13;
