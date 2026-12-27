import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { japanConstruction, japanFlag, JAPAN_PALETTE } from './index';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('Japan construction golden values', () => {
	it('matches the 3:2 field and centred disc of diameter 3/5 H', () => {
		close(japanConstruction.height, 1);
		close(japanConstruction.width, 1.5);
		close(japanConstruction.centre.x, 0.75);
		close(japanConstruction.centre.y, 0.5);
		close(japanConstruction.discDiameter, 0.6);
		close(japanConstruction.discRadius, 0.3);
	});

	it('derives the dimensions from the legal ratios', () => {
		close(japanConstruction.width, japanConstruction.height * (3 / 2));
		close(japanConstruction.discDiameter, japanConstruction.height * (3 / 5));
		close(japanConstruction.discRadius, japanConstruction.discDiameter / 2);
		close(japanConstruction.centre.x, japanConstruction.width / 2);
		close(japanConstruction.centre.y, japanConstruction.height / 2);
		const { ratio } = japanFlag.meta;
		close(ratio.w / ratio.h, japanConstruction.width / japanConstruction.height);
		const bounds = japanConstruction.bounds;
		close(bounds.maxX - bounds.minX, japanConstruction.width);
		close(bounds.maxY - bounds.minY, japanConstruction.height);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(japanFlag, japanFlag.steps.length - 1, 1);
		expect(finalDisplay.length).toBe(2);
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of finalDisplay) {
			expect(item.shape.kind).toBe('fill');
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(japanFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		const allFinite = points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
		expect(allFinite).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(japanFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(japanFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(japanFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(japanFlag.bounds.maxY + 1e-6);
	});
});

describe('Japan palette', () => {
	it('names the two Schedule colours and marks the red hex approximate', () => {
		expect(JAPAN_PALETTE.white.hex).toBe('#FFFFFF');
		expect(JAPAN_PALETTE.white.source).toBe('law');
		expect(JAPAN_PALETTE.red.hex).toBe('#BC002D');
		expect(JAPAN_PALETTE.red.source).toBe('approximate');
	});
});
