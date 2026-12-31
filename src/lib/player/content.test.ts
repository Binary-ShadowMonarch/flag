import { describe, expect, it } from 'vitest';
import { renderFlagSvg } from '../export/svg';
import { listMeta, load } from '../flags/registry';
import { fillColor, resolveColors } from '../render/colors';
import { frame } from './frame';

const attr = (tag: string, name: string): string | undefined =>
	new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

describe('construction content stays in step order', () => {
	it('never shows a primitive before the step that adds it', async () => {
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			const addedAt = new Map<string, number>();
			flag.steps.forEach((step, index) => {
				for (const primitive of step.adds) addedAt.set(primitive.id, index);
			});

			for (let step = 0; step < flag.steps.length; step++) {
				for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
					for (const item of frame(flag, step, progress)) {
						const origin = addedAt.get(item.id);
						expect(origin, `${entry.id} ${item.id} has no source step`).toBeDefined();
						expect(
							origin!,
							`${entry.id} ${item.id} appears at step ${step + 1} before its own step ${origin! + 1}`
						).toBeLessThanOrEqual(step);
					}
				}
			}
		}
	});

	it('shows no solid field at the end of step 1', async () => {
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			const fills = frame(flag, 0, 1).filter((item) => item.shape.kind === 'fill');
			expect(fills, `${entry.id} step 1`).toHaveLength(0);
		}
	});

	it('exports only the primitives present in the frame for each step', async () => {
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			const colors = resolveColors(flag);

			for (let step = 0; step < flag.steps.length; step++) {
				const expected = frame(flag, step, 1);
				const svg = renderFlagSvg(flag, step, 1);

				const paths = svg.match(/<path\b[^>]*>/g) ?? [];
				const fillPaths = paths.filter((tag) => attr(tag, 'fill') !== 'none');
				const strokePaths = paths.filter(
					(tag) => attr(tag, 'fill') === 'none' && attr(tag, 'data-casing') !== 'true'
				);

				const expectedFills = expected
					.filter((item) => item.shape.kind === 'fill')
					.map((item) =>
						item.shape.kind === 'fill'
							? fillColor(item.shape.color, colors, item.tinted)
							: item.shape.kind
					)
					.sort();
				const actualFills = fillPaths.map((tag) => attr(tag, 'fill')).sort();
				expect(actualFills, `${entry.id} step ${step + 1} fills`).toEqual(expectedFills);

				const expectedStrokes = expected.filter(
					(item) =>
						item.shape.kind === 'segment' ||
						item.shape.kind === 'arc' ||
						item.shape.kind === 'circle' ||
						item.shape.kind === 'edge'
				);
				expect(strokePaths.length, `${entry.id} step ${step + 1} strokes`).toBe(
					expectedStrokes.length
				);

				const expectedPoints = expected.filter((item) => item.shape.kind === 'point');
				const points = svg.match(/<circle\b[^>]*>/g) ?? [];
				expect(points.length, `${entry.id} step ${step + 1} points`).toBe(expectedPoints.length);

				const labels = svg.match(/<text\b[^>]*>/g) ?? [];
				const expectedLabels = expectedPoints.filter((item) => item.labelOpacity > 0.01);
				expect(labels.length, `${entry.id} step ${step + 1} labels`).toBe(expectedLabels.length);
			}
		}
	});
});
