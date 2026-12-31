import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { compareFlagToReference } from '../../export/reference-compare';
import { usaConstruction, usaFlag, USA_PALETTE } from './index';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('USA construction golden values', () => {
	it('matches the 19:10 field and thirteen stripes', () => {
		close(usaConstruction.height, 1);
		close(usaConstruction.length, 1.9);
		close(usaConstruction.stripeHeight, 1 / 13);
		close(usaConstruction.stripes.length, 13);
	});

	it('derives the dimensions from the legal ratios', () => {
		close(usaConstruction.length, 19 / 10);
		close(usaConstruction.stripeHeight, usaConstruction.height / 13);
		close(usaConstruction.unionWidth, 0.76);
		close(usaConstruction.unionHeight, 7 / 13);
		const { ratio } = usaFlag.meta;
		close(ratio.w / ratio.h, usaConstruction.length / usaConstruction.height);
		const bounds = usaConstruction.bounds;
		close(bounds.maxX - bounds.minX, usaConstruction.length);
		close(bounds.maxY - bounds.minY, usaConstruction.height);
	});

	it('has fifty stars', () => {
		close(usaConstruction.stars.length, 50);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(usaFlag, usaFlag.steps.length - 1, 1);
		const fills = finalDisplay.filter((item) => item.shape.kind === 'fill');
		expect(fills.length).toBe(64); // 13 stripes + union + 50 stars
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of fills) {
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(usaFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(usaFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(usaFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(usaFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(usaFlag.bounds.maxY + 1e-6);
	});
});

describe('USA palette and sources', () => {
	it('marks all colours approximate and keeps source notes', () => {
		expect(USA_PALETTE.red.hex).toBe('#B31942');
		expect(USA_PALETTE.red.source).toBe('approximate');
		expect(USA_PALETTE.white.hex).toBe('#FFFFFF');
		expect(USA_PALETTE.white.source).toBe('approximate');
		expect(USA_PALETTE.blue.hex).toBe('#0A3161');
		expect(USA_PALETTE.blue.source).toBe('approximate');
		expect(usaFlag.meta.sources.map((source) => source.kind)).toEqual(['primary', 'secondary']);
		expect(usaFlag.meta.checked).toBe('2026-12-28');
		expect(usaFlag.steps.every((step) => step.officialText === undefined)).toBe(true);
	});
});

describe('USA reference render', () => {
	it('matches static/reference-usa.svg in paint order and region', () => {
		const result = compareFlagToReference(usaFlag, 'usa');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	}, 15000);
});
