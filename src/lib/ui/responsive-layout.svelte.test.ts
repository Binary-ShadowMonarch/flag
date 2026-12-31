import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it } from 'vitest';
import { listMeta } from '../flags/registry';
import { pakistanFlag } from '../flags/pakistan';
import Gallery from './Gallery.svelte';
import Visualizer from './Visualizer.svelte';

const VIEWPORTS = [
	{ width: 390, height: 844 },
	{ width: 768, height: 1024 },
	{ width: 1440, height: 900 }
] as const;

const forceReducedMotion = () => {
	const original = window.matchMedia.bind(window);
	window.matchMedia = (query: string) => {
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
	};
	return () => {
		window.matchMedia = original;
	};
};

const hideDevtools = () => {
	// The dev-only Vite devtools dock floats over the page during tests.
	document.querySelector('devframes-dock-embedded')?.remove();
};

const visible = (element: Element): boolean => {
	const box = element.getBoundingClientRect();
	const style = getComputedStyle(element);
	return (
		style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0 && box.height > 0
	);
};

const overlaps = (a: DOMRect, b: DOMRect): boolean =>
	Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
	Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;

const expectDisjoint = (elements: HTMLElement[]) => {
	const boxes = elements.map((element) => element.getBoundingClientRect());
	for (const [index, box] of boxes.entries()) {
		for (const other of boxes.slice(index + 1)) {
			expect(overlaps(box, other), elements[index].outerHTML).toBe(false);
		}
	}
};

const layoutIsClean = () => {
	const viewportWidth = window.innerWidth;
	expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(viewportWidth);
	const header = document.querySelector<HTMLElement>('header')!;
	expect(header.getBoundingClientRect().right).toBeLessThanOrEqual(viewportWidth + 0.5);
	const controls = [...header.querySelectorAll<HTMLElement>('a, button')].filter(visible);
	expectDisjoint(controls);
	const headerBox = header.getBoundingClientRect();
	for (const control of controls) {
		const box = control.getBoundingClientRect();
		expect(box.left).toBeGreaterThanOrEqual(headerBox.left - 0.5);
		expect(box.right).toBeLessThanOrEqual(headerBox.right + 0.5);
	}
};

describe('flag visualizer responsive layout', () => {
	it.each(VIEWPORTS)(
		'fits at $width×$height with no overlap',
		async ({ width, height }) => {
			await page.viewport(width, height);
			window.localStorage.clear();
			window.localStorage.setItem('flag-visualizer-theme', 'light');
			window.localStorage.setItem('flag-visualizer-tint', 'standard');
			const restore = forceReducedMotion();
			try {
				const screen = await render(Visualizer, { props: { flag: pakistanFlag } });
				hideDevtools();
				await expect
					.poll(() => screen.container.querySelector('[aria-live="polite"]')?.textContent)
					.toContain(pakistanFlag.steps[pakistanFlag.steps.length - 1].title);
				await expect
					.poll(() => screen.container.querySelector('canvas') !== null, { timeout: 5000 })
					.toBe(true);
				await document.fonts.ready;
				await new Promise((resolve) => setTimeout(resolve, 120));

				layoutIsClean();

				const stage = screen.container.querySelector<HTMLElement>('.stage-panel')!;
				const toolbar = stage.querySelector<HTMLElement>('.stage-toolbar')!;
				const frame = stage.querySelector<HTMLElement>('.stage-frame')!;
				const toolbarBox = toolbar.getBoundingClientRect();
				const frameBox = frame.getBoundingClientRect();
				expect(toolbarBox.bottom).toBeLessThanOrEqual(frameBox.top + 0.5);
				expect(toolbar.scrollWidth).toBeLessThanOrEqual(toolbar.clientWidth + 1);
				expect(toolbarBox.left).toBeGreaterThanOrEqual(stage.getBoundingClientRect().left - 0.5);
				expect(toolbarBox.right).toBeLessThanOrEqual(stage.getBoundingClientRect().right + 0.5);

				if (width < 900) {
					const card = screen.container.querySelector<HTMLElement>('.card-panel')!;
					expect(frameBox.bottom).toBeLessThanOrEqual(card.getBoundingClientRect().top + 0.5);
				} else {
					const rail = screen.container.querySelector<HTMLElement>('.rail-panel')!;
					const card = screen.container.querySelector<HTMLElement>('.card-panel')!;
					expect(rail.getBoundingClientRect().right).toBeLessThanOrEqual(frameBox.left + 0.5);
					expect(frameBox.right).toBeLessThanOrEqual(card.getBoundingClientRect().left + 0.5);
				}

				await expect(page.getByTestId('visualizer-app')).toMatchScreenshot(
					`visualizer-${width}x${height}.png`,
					{
						comparatorOptions: {
							allowedMismatchedPixelRatio: 0.002,
							threshold: 0.2
						},
						timeout: 5000
					}
				);
				await screen.unmount();
			} finally {
				restore();
			}
		},
		30000
	);
});

describe('gallery responsive layout', () => {
	it.each(VIEWPORTS)(
		'fits at $width×$height with no overlap',
		async ({ width, height }) => {
			await page.viewport(width, height);
			window.localStorage.clear();
			window.localStorage.setItem('flag-visualizer-theme', 'light');
			window.localStorage.setItem('flag-visualizer-tint', 'standard');
			const screen = await render(Gallery, { props: { entries: listMeta() } });
			hideDevtools();
			await expect.poll(() => screen.container.querySelector('h1') !== null).toBe(true);
			await document.fonts.ready;
			await new Promise((resolve) => setTimeout(resolve, 80));

			layoutIsClean();
			const cards = [...screen.container.querySelectorAll<HTMLElement>('.card')];
			expect(cards.length).toBeGreaterThan(0);
			for (const card of cards) {
				const box = card.getBoundingClientRect();
				expect(box.left).toBeGreaterThanOrEqual(-0.5);
				expect(box.right).toBeLessThanOrEqual(width + 0.5);
			}

			const frame = screen.container;
			frame.style.width = `${width}px`;
			frame.style.height = `${height}px`;
			frame.style.overflow = 'hidden';
			frame.dataset.testid = 'gallery-viewport';
			await expect(page.getByTestId('gallery-viewport')).toMatchScreenshot(
				`gallery-${width}x${height}.png`,
				{
					comparatorOptions: {
						allowedMismatchedPixelRatio: 0.002,
						threshold: 0.2
					},
					timeout: 5000
				}
			);
			await screen.unmount();
		},
		30000
	);
});
