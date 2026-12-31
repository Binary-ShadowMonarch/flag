import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { compareFlagToReference } from '../../export/reference-compare';
import { switzerlandConstruction, switzerlandFlag, SWITZERLAND_PALETTE } from './index';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('Switzerland construction golden values', () => {
	it('matches the 1:1 square field', () => {
		close(switzerlandConstruction.height, 1);
		close(switzerlandConstruction.length, 1);
	});

	it('derives the dimensions from the legal ratios', () => {
		close(switzerlandConstruction.length, switzerlandConstruction.height);
		const { ratio } = switzerlandFlag.meta;
		close(ratio.w / ratio.h, switzerlandConstruction.length / switzerlandConstruction.height);
		const bounds = switzerlandConstruction.bounds;
		close(bounds.maxX - bounds.minX, switzerlandConstruction.length);
		close(bounds.maxY - bounds.minY, switzerlandConstruction.height);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(switzerlandFlag, switzerlandFlag.steps.length - 1, 1);
		const fills = finalDisplay.filter((item) => item.shape.kind === 'fill');
		expect(fills.length).toBe(3);
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of fills) {
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(switzerlandFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(switzerlandFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(switzerlandFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(switzerlandFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(switzerlandFlag.bounds.maxY + 1e-6);
	});
});

describe('Switzerland palette and sources', () => {
	it('marks red as law and white as approximate', () => {
		expect(SWITZERLAND_PALETTE.red.hex).toBe('#FF0000');
		expect(SWITZERLAND_PALETTE.red.source).toBe('law');
		expect(SWITZERLAND_PALETTE.white.hex).toBe('#FFFFFF');
		expect(SWITZERLAND_PALETTE.white.source).toBe('approximate');
		expect(switzerlandFlag.meta.sources.map((source) => source.kind)).toEqual([
			'primary',
			'secondary'
		]);
		expect(switzerlandFlag.meta.checked).toBe('2026-12-28');
		expect(switzerlandFlag.steps.every((step) => step.officialText === undefined)).toBe(true);
	});
});

describe('Switzerland reference render', () => {
	it('matches static/reference-switzerland.svg in paint order and region', () => {
		const result = compareFlagToReference(switzerlandFlag, 'switzerland');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	});
});
