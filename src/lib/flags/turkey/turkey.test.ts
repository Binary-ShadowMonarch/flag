import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { compareFlagToReference } from '../../export/reference-compare';
import { turkeyConstruction, turkeyFlag, TURKEY_PALETTE } from './index';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('Turkey construction golden values', () => {
	it('matches the 3:2 field, hem and circles', () => {
		close(turkeyConstruction.height, 1);
		close(turkeyConstruction.length, 1.5);
		close(turkeyConstruction.hem, 1 / 30);
		close(turkeyConstruction.outer.r, 1 / 4);
		close(turkeyConstruction.inner.r, 1 / 5);
		close(turkeyConstruction.outer.c.x, 1 / 30 + 1 / 2);
		close(turkeyConstruction.inner.c.x, 1 / 30 + 1 / 2 + 1 / 16);
		close(turkeyConstruction.starCircle.r, 1 / 8);
	});

	it('derives the dimensions from the rules', () => {
		close(turkeyConstruction.length, turkeyConstruction.height * (3 / 2));
		close(turkeyConstruction.hem, turkeyConstruction.height / 30);
		close(turkeyConstruction.outer.r, turkeyConstruction.height / 4);
		close(turkeyConstruction.inner.r, turkeyConstruction.height / 5);
		const { ratio } = turkeyFlag.meta;
		close(ratio.w / ratio.h, turkeyConstruction.length / turkeyConstruction.height);
		const bounds = turkeyConstruction.bounds;
		close(bounds.maxX - bounds.minX, turkeyConstruction.length);
		close(bounds.maxY - bounds.minY, turkeyConstruction.height);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(turkeyFlag, turkeyFlag.steps.length - 1, 1);
		const fills = finalDisplay.filter((item) => item.shape.kind === 'fill');
		expect(fills.length).toBe(5); // field, hem, crescent(outer+inner), star
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of fills) {
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(turkeyFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(turkeyFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(turkeyFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(turkeyFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(turkeyFlag.bounds.maxY + 1e-6);
	});
});

describe('Turkey palette and sources', () => {
	it('marks both colours approximate and records the primary source caveat', () => {
		expect(TURKEY_PALETTE.red.hex).toBe('#E30A17');
		expect(TURKEY_PALETTE.red.source).toBe('approximate');
		expect(TURKEY_PALETTE.white.hex).toBe('#FFFFFF');
		expect(TURKEY_PALETTE.white.source).toBe('approximate');
		expect(turkeyFlag.meta.sources.map((source) => source.kind)).toEqual([
			'primary',
			'secondary',
			'secondary'
		]);
		expect(turkeyFlag.meta.sources[0].note).toContain(
			'dimension values here were taken from the secondary sources'
		);
		expect(turkeyFlag.meta.checked).toBe('2026-12-28');
		expect(turkeyFlag.steps.every((step) => step.officialText === undefined)).toBe(true);
	});
});

describe('Turkey reference render', () => {
	it('matches static/reference-turkey.svg in paint order and region', () => {
		const result = compareFlagToReference(turkeyFlag, 'turkey');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	});
});
