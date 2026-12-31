import {
	partialPolyline,
	sampleArc,
	sampleCircle,
	samplePath,
	type Vec2
} from '../geometry/primitives';
import type { Shape } from '../flags/types';

export type StrokeShape = Extract<Shape, { kind: 'segment' | 'arc' | 'circle' | 'edge' }>;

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
	} else if (shape.kind === 'circle') {
		points = sampleCircle(shape.c, shape.r);
	} else {
		points = samplePath(shape.path);
		if (points.length > 1) {
			const first = points[0];
			const last = points[points.length - 1];
			if (Math.hypot(first.x - last.x, first.y - last.y) > 1e-7) points.push({ ...first });
		}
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
