import { describe, expect, it } from 'vitest';
import {
	deriveAccent,
	deriveFlagAccent,
	hexToOklch,
	isUsableAccent,
	oklchToHex,
	orderedFlagColors,
	phaseColors,
	type AccentSource
} from './accent';
import { contrastRatio, mixHex, parseHex } from './color';
import { load, listMeta } from './flags/registry';
import type { PaletteEntry } from './flags/types';
import { BASE_THEMES, type ThemeName } from './theme-base';
import { accentTokens, themeCanvas, themeTokens } from './ui/theme';

const THEMES: ThemeName[] = ['light', 'dark'];

const alphaOf = (rgba: string): number => {
	const match = /^rgba\(\d+, \d+, \d+, ([\d.]+)\)$/.exec(rgba);
	expect(match).not.toBeNull();
	return Number(match![1]);
};

const hueDistance = (a: number, b: number): number => {
	const diff = Math.abs(a - b) % 360;
	return diff > 180 ? 360 - diff : diff;
};

describe('OKLCH conversion', () => {
	it('round-trips sRGB colours through OKLCH within one byte per channel', () => {
		for (const hex of ['#DC143C', '#003893', '#BC002D', '#FFFFFF', '#000000', '#2A2520']) {
			const roundTrip = oklchToHex(hexToOklch(hex));
			const a = parseHex(hex);
			const b = parseHex(roundTrip);
			expect(Math.abs(a.r - b.r)).toBeLessThanOrEqual(2);
			expect(Math.abs(a.g - b.g)).toBeLessThanOrEqual(2);
			expect(Math.abs(a.b - b.b)).toBeLessThanOrEqual(2);
		}
	});

	it('rejects white, pale yellow and grey as accent sources', () => {
		expect(isUsableAccent('#FFFFFF')).toBe(false);
		expect(isUsableAccent('#FFF7CC')).toBe(false);
		expect(isUsableAccent('#2A2520')).toBe(false);
		expect(isUsableAccent('#DC143C')).toBe(true);
		expect(isUsableAccent('#006A4E')).toBe(true);
	});
});

describe('accent tokens for every flag', () => {
	it.each(THEMES)('%s theme clears the five token rules', (theme) => {
		for (const entry of listMeta()) {
			const base = BASE_THEMES[theme];
			const tokens = deriveFlagAccent(entry, theme);

			expect(contrastRatio(tokens.accent, base.paper)).toBeGreaterThanOrEqual(3);
			expect(contrastRatio(tokens.accentInk, base.surface)).toBeGreaterThanOrEqual(4.5);
			expect(contrastRatio(tokens.accentContrast, tokens.accent)).toBeGreaterThanOrEqual(4.5);
			expect(contrastRatio(tokens.accentRing, base.paper)).toBeGreaterThanOrEqual(3);
			expect(contrastRatio(tokens.accentRing, base.surface)).toBeGreaterThanOrEqual(3);
			const softOverPanelWash = mixHex(tokens.accent, tokens.panelWash, alphaOf(tokens.accentSoft));
			expect(contrastRatio(tokens.accentInk, softOverPanelWash)).toBeGreaterThanOrEqual(4.5);

			const alpha = alphaOf(tokens.accentSoft);
			expect(alpha).toBeGreaterThanOrEqual(0.11);
			expect(alpha).toBeLessThanOrEqual(0.14);
			expect(tokens.panelWash).toBe(mixHex(tokens.source, base.panel, 0.05));
			expect(tokens.paperWash).toBe(mixHex(tokens.source, base.paper, 0.05));

			// Body copy stays readable over the subtle panel and paper washes.
			expect(contrastRatio(base.ink, tokens.panelWash)).toBeGreaterThanOrEqual(4.5);
			expect(contrastRatio(base.ink, tokens.paperWash)).toBeGreaterThanOrEqual(4.5);
			expect(contrastRatio(base.inkSoft, tokens.panelWash)).toBeGreaterThanOrEqual(4.5);
			expect(contrastRatio(base.inkSoft, tokens.paperWash)).toBeGreaterThanOrEqual(4.5);

			const css = themeTokens(theme, entry);
			expect(css['--accent']).toBe(tokens.accent);
			expect(css['--accent-ink']).toBe(tokens.accentInk);
			expect(css['--accent-contrast']).toBe(tokens.accentContrast);
			expect(css['--accent-soft']).toBe(tokens.accentSoft);
			expect(css['--accent-ring']).toBe(tokens.accentRing);
			expect(accentTokens(theme, entry)['--accent']).toBe(tokens.accent);
			expect(themeCanvas(theme, entry).accent).toBe(tokens.accent);
			expect(themeCanvas(theme, entry).paper).toBe(base.paper);
		}
	});

	it('keeps the source hue while moving lightness', async () => {
		for (const entry of listMeta()) {
			const sourceHex = entry.palette[entry.brand.primary].hex;
			const source = hexToOklch(sourceHex);
			for (const theme of THEMES) {
				const tokens = deriveFlagAccent(entry, theme);
				const derived = hexToOklch(tokens.accent);
				expect(hueDistance(derived.h, source.h)).toBeLessThan(4);
				expect(derived.c).toBeLessThanOrEqual(source.c + 0.005);
				expect(tokens.source).toBe(sourceHex);
			}
		}
		const loaded = await load('nepal');
		expect(loaded).toBeDefined();
		const nepalTokens = deriveFlagAccent(loaded!, 'light');
		expect(hexToOklch(nepalTokens.accent).c).toBeGreaterThan(0.08);
	});
});

describe('tint intensity setting', () => {
	it('scales soft alpha and panel washes while keeping contrast', () => {
		const standard = deriveAccent('#DC143C', 'light', 1);
		const subtle = deriveAccent('#DC143C', 'light', 0.5);
		const strong = deriveAccent('#DC143C', 'light', 1.6);
		expect(alphaOf(subtle.accentSoft)).toBeCloseTo(alphaOf(standard.accentSoft) * 0.5, 3);
		expect(alphaOf(strong.accentSoft)).toBeCloseTo(alphaOf(standard.accentSoft) * 1.6, 3);
		expect(subtle.panelWash).toBe(mixHex(subtle.source, BASE_THEMES.light.panel, 0.025));
		expect(strong.panelWash).toBe(mixHex(strong.source, BASE_THEMES.light.panel, 0.08));
		expect(contrastRatio(standard.accent, BASE_THEMES.light.paper)).toBe(
			contrastRatio(strong.accent, BASE_THEMES.light.paper)
		);
	});
});

describe('accent fallbacks', () => {
	const palette = (entries: Record<string, string>): Record<string, PaletteEntry> =>
		Object.fromEntries(
			Object.entries(entries).map(([key, hex]) => [
				key,
				{ name: key, hex, source: 'approximate' as const }
			])
		);

	it('falls back from an unusable primary to the secondary colour', () => {
		const flag: AccentSource = {
			palette: palette({ white: '#FFFFFF', red: '#BC002D' }),
			brand: { primary: 'white', secondary: 'red' }
		};
		for (const theme of THEMES) {
			const tokens = deriveFlagAccent(flag, theme);
			expect(tokens.source).toBe('#BC002D');
			expect(tokens.accent).toBe(deriveAccent('#BC002D', theme).accent);
		}
	});

	it('falls back to the neutral ink when no palette colour is usable', () => {
		const flag: AccentSource = {
			palette: palette({ white: '#FFFFFF', pale: '#FFF7CC' }),
			brand: { primary: 'white', secondary: 'pale' }
		};
		for (const theme of THEMES) {
			const base = BASE_THEMES[theme];
			const tokens = deriveFlagAccent(flag, theme);
			expect(tokens.source).toBe(base.ink);
			expect(contrastRatio(tokens.accent, base.paper)).toBeGreaterThanOrEqual(3);
			expect(contrastRatio(tokens.accentInk, base.surface)).toBeGreaterThanOrEqual(4.5);
		}
	});

	it('falls back to neutral ink for white passed directly to deriveAccent', () => {
		for (const theme of THEMES) {
			const tokens = deriveAccent('#FFFFFF', theme);
			expect(tokens.source).toBe(BASE_THEMES[theme].ink);
		}
	});
});

describe('flag colours in order', () => {
	it('places brand colours first and cycles one per phase', async () => {
		const nepal = (await load('nepal'))!;
		const japan = (await load('japan'))!;
		expect(orderedFlagColors(nepal)).toEqual(['#DC143C', '#003893', '#FFFFFF']);
		expect(orderedFlagColors(japan)).toEqual(['#BC002D', '#FFFFFF']);
		expect(phaseColors(nepal)).toEqual(['#DC143C', '#003893', '#FFFFFF', '#DC143C']);
		expect(phaseColors(japan)).toEqual(['#BC002D', '#FFFFFF', '#BC002D']);
	});
});
