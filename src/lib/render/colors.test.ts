import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color';
import { listMeta, load } from '../flags/registry';
import { frame } from '../player/frame';
import { BASE_THEMES } from '../theme-base';
import { labelColor, pointColor, resolveColors, strokeColor, strokeWidth } from './colors';

describe('construction line and point colours', () => {
	it('uses ink for current and highlighted lines and accent only for points and labels', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const flag = (await load('india'))!;
			const colors = resolveColors(flag, {
				paper: BASE_THEMES[theme].paper,
				ink: BASE_THEMES[theme].ink,
				accent: theme === 'light' ? '#C2410C' : '#FB923C',
				dim: BASE_THEMES[theme].canvasDim
			});
			const item = frame(flag, 0, 1).find((entry) => entry.shape.kind === 'segment');
			expect(item).toBeDefined();
			for (const emphasis of ['current', 'highlight'] as const) {
				const active = { ...item!, emphasis };
				expect(strokeColor(active, colors)).toBe(colors.ink);
				expect(pointColor(active, colors)).toBe(colors.accent);
				expect(labelColor(active, colors)).toBe(colors.accent);
			}
		}
	});

	it('optical colours come from the flag, with tint reserved for white on bare paper', async () => {
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			const finalizeIndex = flag.steps.findIndex((step) => step.id === flag.finalizeStepId);
			expect(finalizeIndex).toBeGreaterThanOrEqual(0);
			for (let step = 0; step < finalizeIndex; step++) {
				const tinted = frame(flag, step, 1).filter((item) => item.tinted);
				if (flag.tintWhiteOnPaper) {
					for (const item of tinted) {
						expect(item.shape.kind).toBe('fill');
						expect(item.shape.kind === 'fill' ? item.shape.color : '').toBe('white');
					}
				} else {
					expect(tinted, `${entry.id} step ${step + 1}`).toHaveLength(0);
				}
			}
		}
	});

	it('draws a hairline edge around every flag only after its outline is built', async () => {
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			const edgePrimitive = flag.steps
				.flatMap((step, stepIndex) => step.adds.map((primitive) => ({ primitive, stepIndex })))
				.find(({ primitive }) => primitive.shape.kind === 'edge');
			expect(edgePrimitive, `${entry.id} edge`).toBeDefined();
			expect(edgePrimitive!.primitive.role).toBe('final');
			const edgeStep = flag.steps[edgePrimitive!.stepIndex];
			const outlineEnds = edgeStep.adds
				.filter(
					(primitive) =>
						primitive.shape.kind === 'segment' &&
						(primitive.id.startsWith('edge-') || primitive.id.startsWith('field-'))
				)
				.map((primitive) => primitive.timing?.end ?? 1);
			if (outlineEnds.length > 0) {
				expect(edgePrimitive!.primitive.timing?.start ?? 0).toBeGreaterThanOrEqual(
					Math.max(...outlineEnds)
				);
			}
			expect(
				frame(flag, edgePrimitive!.stepIndex, 0).some((item) => item.shape.kind === 'edge')
			).toBe(false);
			expect(
				frame(flag, edgePrimitive!.stepIndex, 1).some((item) => item.shape.kind === 'edge')
			).toBe(true);

			for (const theme of ['light', 'dark'] as const) {
				const base = BASE_THEMES[theme];
				const colors = resolveColors(flag, {
					paper: base.paper,
					ink: base.ink,
					accent: '#C2410C',
					dim: base.canvasDim
				});
				const edge = frame(flag, flag.steps.length - 1, 1).find(
					(item) => item.shape.kind === 'edge'
				)!;
				expect(edge).toBeDefined();
				expect(strokeColor(edge, colors)).toBe(colors.dim);
				expect(strokeWidth(edge)).toBeLessThanOrEqual(1.5);
				expect(contrastRatio(strokeColor(edge, colors), base.paper)).toBeGreaterThanOrEqual(3);
			}
		}
	});

	it('keeps white areas distinguishable with a hairline edge in both themes', async () => {
		for (const entry of listMeta()) {
			const flag = (await load(entry.id))!;
			for (const theme of ['light', 'dark'] as const) {
				const base = BASE_THEMES[theme];
				const colors = resolveColors(flag, {
					paper: base.paper,
					ink: base.ink,
					accent: '#C2410C',
					dim: base.canvasDim
				});
				const final = frame(flag, flag.steps.length - 1, 1);
				const edge = final.find((item) => item.shape.kind === 'edge')!;
				expect(edge).toBeDefined();
				const edgeColor = strokeColor(edge, colors);
				for (const item of final) {
					if (item.shape.kind !== 'fill') continue;
					const hex = flag.palette[item.shape.color]?.hex;
					if (!hex) continue;
					const light = hex.toUpperCase() === '#FFFFFF';
					if (light) {
						expect(item.tinted).toBe(false);
						expect(contrastRatio(edgeColor, hex)).toBeGreaterThanOrEqual(2);
					}
				}
				expect(contrastRatio(edgeColor, base.paper)).toBeGreaterThanOrEqual(3);
			}
		}
	});
});
