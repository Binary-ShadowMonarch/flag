import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { compareFlagToReference } from '../../export/reference-compare';
import { pakistanConstruction, pakistanFlag, PAKISTAN_PALETTE } from './index';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('Pakistan construction golden values', () => {
	it('matches the 3:2 field and white bar', () => {
		close(pakistanConstruction.height, 1);
		close(pakistanConstruction.length, 1.5);
		close(pakistanConstruction.whiteWidth, 1.5 / 4);
		close(pakistanConstruction.greenWidth, 1.5 - 1.5 / 4);
	});

	it('derives the dimensions from the rules', () => {
		close(pakistanConstruction.length, pakistanConstruction.height * (3 / 2));
		close(pakistanConstruction.whiteWidth, pakistanConstruction.length / 4);
		close(
			pakistanConstruction.greenWidth,
			pakistanConstruction.length - pakistanConstruction.whiteWidth
		);
		const { ratio } = pakistanFlag.meta;
		close(ratio.w / ratio.h, pakistanConstruction.length / pakistanConstruction.height);
		const bounds = pakistanConstruction.bounds;
		close(bounds.maxX - bounds.minX, pakistanConstruction.length);
		close(bounds.maxY - bounds.minY, pakistanConstruction.height);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(pakistanFlag, pakistanFlag.steps.length - 1, 1);
		const fills = finalDisplay.filter((item) => item.shape.kind === 'fill');
		expect(fills.length).toBe(4); // white field, green field, crescent, star
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of fills) {
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(pakistanFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(pakistanFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(pakistanFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(pakistanFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(pakistanFlag.bounds.maxY + 1e-6);
	});
});

describe('Pakistan palette and sources', () => {
	it('marks green approximate and records the primary source caveat', () => {
		expect(PAKISTAN_PALETTE.green.hex).toBe('#01411C');
		expect(PAKISTAN_PALETTE.green.source).toBe('approximate');
		expect(PAKISTAN_PALETTE.white.hex).toBe('#FFFFFF');
		expect(PAKISTAN_PALETTE.white.source).toBe('approximate');
		expect(pakistanFlag.meta.sources.map((source) => source.kind)).toEqual([
			'primary',
			'secondary',
			'secondary'
		]);
		expect(pakistanFlag.meta.sources[0].note).toContain(
			'omits the sentence giving the outer arc radius'
		);
		expect(pakistanFlag.meta.checked).toBe('2026-12-28');
		expect(pakistanFlag.steps.every((step) => step.officialText === undefined)).toBe(true);
	});
});

describe('Pakistan reference render', () => {
	it('matches static/reference-pakistan.svg in paint order and region', () => {
		const result = compareFlagToReference(pakistanFlag, 'pakistan');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	});
});
