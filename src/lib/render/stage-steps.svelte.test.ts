import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it } from 'vitest';
import { listMeta, load } from '../flags/registry';
import StageSnapshot from './StageSnapshot.svelte';

describe('every flag at the first, middle and last step', () => {
	it.each(listMeta().map((entry) => entry.id))(
		'%s',
		async (id) => {
			const flag = (await load(id))!;
			await page.viewport(960, 720);
			const last = flag.steps.length - 1;
			const middle = Math.floor(last / 2);
			for (const stepIndex of [0, middle, last]) {
				const screen = await render(StageSnapshot, {
					props: {
						flag,
						stepIndex,
						autoZoom: false
					}
				});
				await expect
					.poll(() => screen.container.querySelector('canvas') !== null, { timeout: 5000 })
					.toBe(true);
				await expect(page.getByTestId('stage-snapshot')).toMatchScreenshot(
					`${id}-step-${stepIndex + 1}.png`,
					{
						comparatorOptions: {
							allowedMismatchedPixelRatio: 0.002,
							threshold: 0.2
						},
						timeout: 5000
					}
				);
				await screen.unmount();
			}
		},
		30000
	);
});
