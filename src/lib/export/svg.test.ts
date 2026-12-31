import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { listMeta, load } from '../flags/registry';
import { frame } from '../player/frame';
import { hasSolidField, showsCasing } from '../render/colors';
import { compareFlagToReference } from './reference-compare';
import { renderFlagSvg } from './svg';

const pathTags = (svg: string): string[] => svg.match(/<path [^>]+\/>/g) ?? [];
const attr = (tag: string, name: string): string => {
	const match = new RegExp(`\\b${name}="([^"]*)"`).exec(tag);
	if (!match) throw new Error(`missing ${name} in ${tag}`);
	return match[1];
};

describe('SVG export of the finished flag', () => {
	it('matches static/reference-nepal.svg in paint order and region', () => {
		const result = compareFlagToReference(nepalFlag, 'nepal');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	}, 15000);

	it('draws the same paper casing as the canvas whenever a solid field is visible', async () => {
		let casingCount = 0;
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			for (let step = 0; step < flag.steps.length; step++) {
				const list = frame(flag, step, 1);
				const solid = hasSolidField(list);
				const expected = list.filter(
					(item) =>
						item.shape.kind !== 'fill' && item.shape.kind !== 'point' && showsCasing(item, solid)
				).length;
				const svg = renderFlagSvg(flag, step, 1, { width: 900 });
				const tags = pathTags(svg);
				const casings = tags.filter((tag) => tag.includes('data-casing="true"'));
				expect(casings, `${entry.id} step ${step + 1}`).toHaveLength(expected);
				casingCount += casings.length;

				for (const [index, tag] of tags.entries()) {
					if (!tag.includes('data-casing="true"')) continue;
					const main = tags[index + 1];
					expect(main).toBeDefined();
					expect(main).not.toContain('data-casing="true"');
					expect(attr(main, 'd')).toBe(attr(tag, 'd'));
					const casingWidth = Number(attr(tag, 'stroke-width'));
					const mainWidth = Number(attr(main, 'stroke-width'));
					expect(casingWidth - mainWidth).toBeCloseTo(3, 5);
					expect(attr(tag, 'opacity')).toBe(attr(main, 'opacity'));
				}
			}
		}
		expect(casingCount).toBeGreaterThan(0);
	});

	it('keeps rail thumbnails legible with a minimum stroke and no dimming', async () => {
		const flag = (await load('japan'))!;
		const base = renderFlagSvg(flag, 1, 1, { width: 300, showLabels: false, showGuides: true });
		const thumb = renderFlagSvg(flag, 1, 1, {
			width: 300,
			showLabels: false,
			showGuides: true,
			minStrokeWidth: 17,
			noDimming: true
		});
		const stroked = (svg: string) =>
			pathTags(svg).filter((tag) => /\bstroke=/.test(tag) && !tag.includes('data-casing="true"'));
		expect(stroked(base).some((tag) => Number(attr(tag, 'stroke-width')) < 1.5)).toBe(true);
		expect(stroked(base).some((tag) => attr(tag, 'opacity') !== '1.000')).toBe(true);
		for (const tag of stroked(thumb)) {
			expect(Number(attr(tag, 'stroke-width'))).toBeGreaterThanOrEqual(17);
			expect(attr(tag, 'opacity')).toBe('1.000');
		}
	});
});
