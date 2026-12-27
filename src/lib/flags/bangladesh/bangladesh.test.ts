import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { bangladeshConstruction, bangladeshFlag, BANGLADESH_PALETTE } from './index';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('Bangladesh construction golden values', () => {
	it('matches the 10:6 field, offset centre and one-fifth radius', () => {
		close(bangladeshConstruction.height, 1);
		close(bangladeshConstruction.length, 1.666667);
		close(bangladeshConstruction.centre.x, 0.75);
		close(bangladeshConstruction.centre.y, 0.5);
		close(bangladeshConstruction.radius, 0.333333);
	});

	it('derives the dimensions from the rules', () => {
		close(bangladeshConstruction.length, (10 / 6) * bangladeshConstruction.height);
		close(bangladeshConstruction.radius, bangladeshConstruction.length / 5);
		close(bangladeshConstruction.centre.x, bangladeshConstruction.length * (9 / 20));
		close(bangladeshConstruction.centre.y, bangladeshConstruction.height / 2);
		const { ratio } = bangladeshFlag.meta;
		close(ratio.w / ratio.h, bangladeshConstruction.length / bangladeshConstruction.height);
		const bounds = bangladeshConstruction.bounds;
		close(bounds.maxX - bounds.minX, bangladeshConstruction.length);
		close(bounds.maxY - bounds.minY, bangladeshConstruction.height);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(bangladeshFlag, bangladeshFlag.steps.length - 1, 1);
		expect(finalDisplay.length).toBe(2);
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of finalDisplay) {
			expect(item.shape.kind).toBe('fill');
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(bangladeshFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(bangladeshFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(bangladeshFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(bangladeshFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(bangladeshFlag.bounds.maxY + 1e-6);
	});
});

describe('Bangladesh palette', () => {
	it('marks both dye-based colours approximate', () => {
		expect(BANGLADESH_PALETTE.green.hex).toBe('#006A4E');
		expect(BANGLADESH_PALETTE.green.source).toBe('approximate');
		expect(BANGLADESH_PALETTE.red.hex).toBe('#F42A41');
		expect(BANGLADESH_PALETTE.red.source).toBe('approximate');
	});
});
