import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { pakistanFlag } from '../flags/pakistan';
import Visualizer from './Visualizer.svelte';
import { strings } from './strings';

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

describe('mobile header', () => {
	it('collapses secondary actions into one overflow menu at 390px without overlap', async () => {
		await page.viewport(390, 844);
		const screen = await render(Visualizer, { props: { flag: pakistanFlag } });
		const topbar = screen.container.querySelector<HTMLElement>('.topbar')!;
		await expect.poll(() => topbar.querySelector('.overflow-trigger')).not.toBeNull();

		const actions = [...topbar.querySelectorAll<HTMLElement>('.header-actions > *')].filter(
			visible
		);
		const boxes = actions.map((element) => element.getBoundingClientRect());
		const topbarBox = topbar.getBoundingClientRect();
		for (const [index, box] of boxes.entries()) {
			expect(box.left).toBeGreaterThanOrEqual(topbarBox.left);
			expect(box.right).toBeLessThanOrEqual(topbarBox.right + 0.5);
			for (const other of boxes.slice(index + 1)) {
				expect(overlaps(box, other), `${actions[index].outerHTML}`).toBe(false);
			}
		}

		const brand = topbar.querySelector<HTMLElement>('.brand')!.getBoundingClientRect();
		for (const box of boxes) {
			expect(overlaps(brand, box)).toBe(false);
		}

		const steps = topbar.querySelector<HTMLElement>('.steps-trigger')!;
		expect(steps.scrollWidth).toBeLessThanOrEqual(steps.clientWidth + 1);
		const collapsible = [
			...topbar.querySelectorAll<HTMLElement>('.header-button.collapsible')
		].filter(visible);
		expect(collapsible).toHaveLength(0);
		expect(topbar.querySelector('.brand-meta .source-link')).not.toBeNull();
		expect(visible(topbar.querySelector('.brand-meta .source-link')!)).toBe(false);

		const trigger = topbar.querySelector<HTMLButtonElement>('.overflow-trigger')!;
		trigger.click();
		await expect.poll(() => topbar.querySelector('[role="menu"]')).not.toBeNull();
		const items = [...topbar.querySelectorAll<HTMLElement>('.overflow-item')];
		expect(items.map((item) => item.textContent?.trim())).toEqual(
			expect.arrayContaining([
				strings.header.toDark,
				strings.header.about,
				strings.header.share,
				strings.identity.source
			])
		);

		items[0].click();
		await expect.poll(() => topbar.querySelector('[role="menu"]')).toBeNull();
		expect(trigger.getAttribute('aria-expanded')).toBe('false');

		trigger.click();
		await expect.poll(() => topbar.querySelector('[role="menu"]')).not.toBeNull();
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await expect.poll(() => topbar.querySelector('[role="menu"]')).toBeNull();
		expect(document.activeElement).toBe(trigger);

		await screen.unmount();
	});
});

describe('rail thumbnails', () => {
	it('renders early steps with a minimum 1.5px equivalent stroke and full opacity', async () => {
		await page.viewport(1280, 800);
		const screen = await render(Visualizer, { props: { flag: pakistanFlag } });
		await expect.poll(() => screen.container.querySelector('img.thumb')).not.toBeNull();
		const src = screen.container.querySelector<HTMLImageElement>('img.thumb')!.src;
		const svg = decodeURIComponent(src.split(',')[1]);
		const strokes = (svg.match(/<path [^>]+\/>/g) ?? []).filter(
			(tag) => /\bstroke=/.test(tag) && !tag.includes('data-casing="true"')
		);
		expect(strokes.length).toBeGreaterThan(0);
		for (const tag of strokes) {
			const width = Number(/\bstroke-width="([^"]*)"/.exec(tag)?.[1]);
			expect(width).toBeGreaterThanOrEqual(17);
			expect(/\bopacity="([^"]*)"/.exec(tag)?.[1]).toBe('1.000');
		}
		await screen.unmount();
	});
});

describe('completion', () => {
	it('opens no dialog when the last step is reached', async () => {
		await page.viewport(1280, 800);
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
