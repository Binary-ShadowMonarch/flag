import { describe, expect, it } from 'vitest';
import { listMeta, load } from './registry';
import { frame } from '../player/frame';
import {
	boundsOfPoints,
	sampleArc,
	sampleCircle,
	samplePath,
	type Vec2
} from '../geometry/primitives';
import type { Flag, Shape } from './types';

const shapePoints = (shape: Shape): Vec2[] => {
	switch (shape.kind) {
		case 'segment':
			return [shape.a, shape.b];
		case 'arc':
			return sampleArc(shape.c, shape.r, shape.from, shape.to);
		case 'circle':
			return sampleCircle(shape.c, shape.r, 64);
		case 'point':
			return [shape.at];
		case 'edge':
			return samplePath(shape.path);
		case 'fill': {
			const points = samplePath(shape.path);
			for (const hole of shape.holes ?? []) points.push(...samplePath(hole));
			return points;
		}
	}
};

const finiteness = (value: unknown, path = 'flag'): string[] => {
	if (typeof value === 'number') {
		return Number.isFinite(value) ? [] : [`${path} is not finite`];
	}
	if (Array.isArray(value)) {
		return value.flatMap((item, index) => finiteness(item, `${path}[${index}]`));
	}
	if (value && typeof value === 'object') {
		return Object.entries(value).flatMap(([key, item]) => finiteness(item, `${path}.${key}`));
	}
	return [];
};

const contractChecks = (flag: Flag): void => {
	expect(flag.phases.length).toBeGreaterThan(0);
	expect(flag.finalizeStepId).toBeTruthy();
	expect(flag.steps.length).toBeGreaterThan(0);

	const ids = new Set<string>();
	const seen = new Set<string>();
	let previousClause = -Infinity;
	const phaseIds = new Set(flag.phases.map((phase) => phase.id));

	for (const step of flag.steps) {
		expect(step.id).toBeTruthy();
		expect(ids.has(step.id)).toBe(false);
		ids.add(step.id);

		expect(step.clause).toBeGreaterThan(previousClause);
		previousClause = step.clause;

		expect(phaseIds.has(step.phase)).toBe(true);
		expect(step.durationMs).toBeGreaterThan(0);

		for (const highlight of step.highlights) {
			expect(seen.has(highlight)).toBe(true);
		}

		for (const primitive of step.adds) {
			expect(primitive.id).toBeTruthy();
			expect(ids.has(primitive.id)).toBe(false);
			ids.add(primitive.id);
			if (primitive.shape.kind === 'fill') {
				expect(Object.hasOwn(flag.palette, primitive.shape.color)).toBe(true);
			}
			seen.add(primitive.id);
		}
	}

	// Phases must be contiguous so the timeline and progress bar group them cleanly.
	const seenPhases = new Set<string>();
	let previousPhase = '';
	for (const step of flag.steps) {
		if (step.phase !== previousPhase) {
			expect(seenPhases.has(step.phase)).toBe(false);
			seenPhases.add(step.phase);
			previousPhase = step.phase;
		}
	}

	expect(flag.steps.some((step) => step.id === flag.finalizeStepId)).toBe(true);

	const finalDisplay = frame(flag, flag.steps.length - 1, 1);
	expect(finalDisplay.length).toBeGreaterThan(0);
	expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);

	const finalPoints: Vec2[] = [];
	for (const step of flag.steps) {
		for (const primitive of step.adds) {
			if (primitive.role !== 'final') continue;
			finalPoints.push(...shapePoints(primitive.shape));
		}
	}
	expect(finalPoints.length).toBeGreaterThan(0);
	for (const point of finalPoints) {
		expect(point.x).toBeGreaterThanOrEqual(flag.bounds.minX - 1e-6);
		expect(point.x).toBeLessThanOrEqual(flag.bounds.maxX + 1e-6);
		expect(point.y).toBeGreaterThanOrEqual(flag.bounds.minY - 1e-6);
		expect(point.y).toBeLessThanOrEqual(flag.bounds.maxY + 1e-6);
	}
	expect(boundsOfPoints(finalPoints).minX).toBeGreaterThanOrEqual(flag.bounds.minX - 1e-6);

	expect(finiteness(flag)).toEqual([]);
};

describe('flag registry contract', () => {
	it('exposes a small deduplicated index and loads every flag lazily', async () => {
		const entries = listMeta();
		expect(entries.length).toBeGreaterThan(0);
		expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);

		for (const entry of entries) {
			const flag = await load(entry.id);
			expect(flag).toBeDefined();
			expect(flag!.id).toBe(entry.id);
			expect(flag!.copy.title).toBe(entry.title);
			expect(flag!.steps.length).toBe(entry.stepCount);
			expect(flag!.palette).toEqual(entry.palette);
			expect(flag!.phases).toEqual(entry.phases);
			expect(flag!.meta).toEqual(entry.meta);

			// The lightweight gallery preview must match the real final display
			// list exactly, in layer order, so it can never drift from the flag.
			expect(entry.preview.bounds).toEqual(flag!.bounds);
			const finalFills = frame(flag!, flag!.steps.length - 1, 1)
				.filter((item) => item.shape.kind === 'fill')
				.map((item, index) => ({
					index,
					fill: {
						path: item.shape.kind === 'fill' ? item.shape.path : [],
						...(item.shape.kind === 'fill' && item.shape.holes ? { holes: item.shape.holes } : {}),
						color: item.shape.kind === 'fill' ? item.shape.color : '',
						layer: item.shape.kind === 'fill' ? (item.shape.layer ?? 20) : 20
					}
				}))
				.sort((a, b) => a.fill.layer - b.fill.layer || a.index - b.index)
				.map(({ fill }) => fill);
			expect(
				entry.preview.fills.map((fill) => ({
					path: fill.path,
					...(fill.holes ? { holes: fill.holes } : {}),
					color: fill.color,
					layer: fill.layer ?? 20
				}))
			).toEqual(finalFills);

			if (entry.galleryPreview) {
				expect(entry.galleryPreview.bounds).toEqual(flag!.bounds);
				for (const fill of entry.galleryPreview.fills) {
					expect(Object.hasOwn(flag!.palette, fill.color)).toBe(true);
				}
			}
		}
		expect(await load('does-not-exist')).toBeUndefined();
	});

	it('satisfies the data contract for every registered flag', async () => {
		for (const entry of listMeta()) {
			const flag = await load(entry.id);
			expect(flag).toBeDefined();
			contractChecks(flag!);
		}
	});
});
