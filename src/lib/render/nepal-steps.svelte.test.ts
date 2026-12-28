import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import StageSnapshot from './StageSnapshot.svelte';

const stepIndexForClause = (clause: number) =>
	nepalFlag.steps.findIndex((step) => step.clause === clause);

describe('Nepal moon and sun ray rendering', () => {
	it.each([18, 22, 23])('matches the visual snapshot for step %i', async (clause) => {
		await page.viewport(960, 720);
		const screen = await render(StageSnapshot, {
			props: {
				flag: nepalFlag,
				stepIndex: stepIndexForClause(clause),
				autoZoom: true
			}
		});
		await expect
			.poll(() => screen.container.querySelector('canvas') !== null, { timeout: 5000 })
			.toBe(true);
		await expect(page.getByTestId('stage-snapshot')).toMatchScreenshot(`nepal-step-${clause}.png`, {
			comparatorOptions: {
				allowedMismatchedPixelRatio: 0.002,
				threshold: 0.2
			},
			timeout: 5000
		});
	});
});
