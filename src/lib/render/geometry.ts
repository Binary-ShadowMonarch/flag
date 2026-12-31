import { partialPolyline, sampleArc, sampleCircle, type Vec2 } from '../geometry/primitives';
import type { Shape } from '../flags/types';

export type StrokeShape = Extract<Shape, { kind: 'segment' | 'arc' | 'circle' }>;

export const STROKE_Z = 0.04;
export const POINT_Z = 0.05;
export const LABEL_Z = 0.06;

export const STROKE_ORDER = 40;
export const POINT_ORDER = 50;
export const LABEL_ORDER = 60;

export const strokePolyline = (shape: StrokeShape, progress: number): Vec2[] => {
	let points: Vec2[];
	if (shape.kind === 'segment') {
		points = [shape.a, shape.b];
	} else if (shape.kind === 'arc') {
		points = sampleArc(shape.c, shape.r, shape.from, shape.to);
	} else {
		points = sampleCircle(shape.c, shape.r);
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
