import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { compareFlagToReference } from '../../export/reference-compare';
import { indiaConstruction, indiaFlag, INDIA_PALETTE } from './index';
import { indiaGalleryPreview, indiaPreview } from './preview';

const close = (actual: number, expected: number) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1e-6);
};

describe('India construction golden values', () => {
	it('matches the 3:2 field and three equal bands', () => {
		close(indiaConstruction.height, 1);
		close(indiaConstruction.length, 1.5);
		close(indiaConstruction.band, 1 / 3);
		close(indiaConstruction.centre.x, 0.75);
		close(indiaConstruction.centre.y, 0.5);
	});

	it('derives the dimensions from the legal ratios', () => {
		close(indiaConstruction.length, indiaConstruction.height * (3 / 2));
		close(indiaConstruction.band, indiaConstruction.height / 3);
		close(indiaConstruction.centre.x, indiaConstruction.length / 2);
		close(indiaConstruction.centre.y, indiaConstruction.height / 2);
		const { ratio } = indiaFlag.meta;
		close(ratio.w / ratio.h, indiaConstruction.length / indiaConstruction.height);
		const bounds = indiaConstruction.bounds;
		close(bounds.maxX - bounds.minX, indiaConstruction.length);
		close(bounds.maxY - bounds.minY, indiaConstruction.height);
	});

	it('has the chakra dimensions from the data file', () => {
		close(indiaConstruction.rimOuter, 0.154167);
		close(indiaConstruction.rimInner, 0.135667);
		close(indiaConstruction.hubRadius, 0.026208);
		close(indiaConstruction.spokeCount, 24);
	});

	it('simplifies the wheel for the gallery card while keeping the ring and spokes', () => {
		expect(indiaPreview.fills).toHaveLength(29);
		expect(indiaGalleryPreview.fills).toHaveLength(17);
		const ring = indiaGalleryPreview.fills.find((fill) => fill.holes?.length);
		expect(ring).toBeDefined();
		expect(ring!.color).toBe('navy');
		const spokes = indiaGalleryPreview.fills.filter(
			(fill) => fill.color === 'navy' && !fill.holes && fill.path.length === 5
		);
		expect(spokes).toHaveLength(12);
	});

	it('keeps the final shapes inside the bounds and finite', () => {
		const finalDisplay = frame(indiaFlag, indiaFlag.steps.length - 1, 1);
		const fills = finalDisplay.filter((item) => item.shape.kind === 'fill');
		expect(fills.length).toBe(29); // 3 bands + rim + hub + 24 spokes
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of fills) {
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(indiaFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(indiaFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(indiaFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(indiaFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(indiaFlag.bounds.maxY + 1e-6);
	});
});

describe('India palette and sources', () => {
	it('marks all colours approximate and keeps source notes', () => {
		expect(INDIA_PALETTE.saffron.hex).toBe('#FF671F');
		expect(INDIA_PALETTE.saffron.source).toBe('approximate');
		expect(INDIA_PALETTE.white.hex).toBe('#FFFFFF');
		expect(INDIA_PALETTE.white.source).toBe('approximate');
		expect(INDIA_PALETTE.green.hex).toBe('#046A38');
		expect(INDIA_PALETTE.green.source).toBe('approximate');
		expect(INDIA_PALETTE.navy.hex).toBe('#06038D');
		expect(INDIA_PALETTE.navy.source).toBe('approximate');
		expect(indiaFlag.meta.sources.map((source) => source.kind)).toEqual([
			'government',
			'secondary',
			'secondary'
		]);
		expect(indiaFlag.meta.checked).toBe('2026-12-28');
		expect(indiaFlag.steps.every((step) => step.officialText === undefined)).toBe(true);
	});
});

describe('India reference render', () => {
	it('matches static/reference-india.svg in paint order and region', () => {
		const result = compareFlagToReference(indiaFlag, 'india');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	});
});
