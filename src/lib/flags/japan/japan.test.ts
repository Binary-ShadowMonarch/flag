import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { compareFlagToReference } from '../../export/reference-compare';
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
		const fills = finalDisplay.filter((item) => item.shape.kind === 'fill');
		expect(fills.length).toBe(2);
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of fills) {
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

describe('Japan palette and sources', () => {
	it('marks both screen colours approximate and keeps source notes', () => {
		expect(JAPAN_PALETTE.white.hex).toBe('#FFFFFF');
		expect(JAPAN_PALETTE.white.source).toBe('approximate');
		expect(JAPAN_PALETTE.red.hex).toBe('#BC002D');
		expect(JAPAN_PALETTE.red.source).toBe('approximate');
		expect(JAPAN_PALETTE.red.note).toBe(
			'The 1999 law as summarised in the sources gives no hex value'
		);
		expect(japanFlag.meta.sources.map((source) => source.kind)).toEqual([
			'government',
			'secondary'
		]);
		expect(japanFlag.meta.checked).toBe('2026-12-28');
		expect(japanFlag.steps.every((step) => step.officialText === undefined)).toBe(true);
	});
});

describe('Japan reference render', () => {
	it('matches static/reference-japan.svg in paint order and region', () => {
		const result = compareFlagToReference(japanFlag, 'japan');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	});
});
