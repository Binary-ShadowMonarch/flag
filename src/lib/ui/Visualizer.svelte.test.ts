import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import Visualizer from './Visualizer.svelte';

describe('completion', () => {
	it('opens no dialog when the last step is reached', async () => {
		await page.viewport(1280, 800);
		const original = window.matchMedia.bind(window);
		window.matchMedia = ((query: string) => {
			const result = original(query);
			if (!query.includes('prefers-reduced-motion')) return result;
			return {
				...result,
				matches: true,
				media: query,
				addEventListener: () => {},
				removeEventListener: () => {},
				addListener: () => {},
				removeListener: () => {},
				dispatchEvent: () => false
			} as MediaQueryList;
		}) as typeof window.matchMedia;

		try {
			const screen = await render(Visualizer, { props: { flag: nepalFlag } });
			await expect
				.poll(() => screen.container.querySelector('[aria-live="polite"]')?.textContent)
				.toContain(nepalFlag.steps[nepalFlag.steps.length - 1].title);
			await new Promise((resolve) => setTimeout(resolve, 120));
			expect(document.querySelector('dialog[open]')).toBeNull();
			await screen.unmount();
		} finally {
			window.matchMedia = original;
		}
	});
});
