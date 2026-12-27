import { deriveAccent, deriveFlagAccent, type AccentSource, type AccentTokens } from '../accent';
import { mixHex } from '../color';
import type { ThemeOverrides } from '../render/colors';
import { BASE_THEMES, type ThemeName } from '../theme-base';

export type { ThemeName };

export type Theme = {
	canvas: ThemeOverrides;
	css: Record<string, string>;
};

export const accentFor = (name: ThemeName, flag?: AccentSource): AccentTokens =>
	flag ? deriveFlagAccent(flag, name) : deriveAccent(BASE_THEMES[name].ink, name);

/** Interface tokens for the current theme and optional flag accent. */
export const themeTokens = (name: ThemeName, flag?: AccentSource): Record<string, string> => {
	const base = BASE_THEMES[name];
	const accent = accentFor(name, flag);
	return {
		'--paper': base.paper,
		'--panel': base.panel,
		'--surface': base.surface,
		'--ink': base.ink,
		'--ink-soft': base.inkSoft,
		'--dim': base.dim,
		'--line': base.line,
		'--line-strong': base.lineStrong,
		'--accent': accent.accent,
		'--accent-ink': accent.accentInk,
		'--accent-contrast': accent.accentContrast,
		'--accent-soft': accent.accentSoft,
		'--accent-ring': accent.accentRing,
		'--panel-wash': accent.panelWash,
		'--paper-wash': accent.paperWash,
		'--backdrop': base.backdrop,
		'--shadow': base.shadow,
		'--grid-line': base.gridLine
	};
};

/** Only the accent tokens, for gallery cards that carry their own flag. */
export const accentTokens = (name: ThemeName, flag: AccentSource): Record<string, string> => {
	const accent = accentFor(name, flag);
	return {
		'--accent': accent.accent,
		'--accent-ink': accent.accentInk,
		'--accent-contrast': accent.accentContrast,
		'--accent-soft': accent.accentSoft,
		'--accent-ring': accent.accentRing,
		'--panel-wash': accent.panelWash,
		'--paper-wash': accent.paperWash
	};
};

/** Canvas colours for the current theme and optional flag. */
export const themeCanvas = (name: ThemeName, flag?: AccentSource): ThemeOverrides => {
	const base = BASE_THEMES[name];
	const accent = accentFor(name, flag);
	const tintAmount = name === 'dark' ? 0.32 : 0.22;
	return {
		paper: base.paper,
		ink: base.ink,
		accent: accent.accent,
		dim: base.canvasDim,
		tint: mixHex(accent.source, base.paper, tintAmount)
	};
};

const serialise = (tokens: Record<string, string>): string =>
	Object.entries(tokens)
		.map(([key, value]) => `${key}: ${value}`)
		.join('; ');

/** Serialise the theme tokens for an inline style attribute. */
export const themeStyle = (name: ThemeName, flag?: AccentSource): string =>
	serialise(themeTokens(name, flag));

/** Serialise only the accent tokens for a gallery card. */
export const accentStyle = (name: ThemeName, flag: AccentSource): string =>
	serialise(accentTokens(name, flag));

/** Neutral themes kept as a convenient snapshot for callers without a flag. */
export const THEMES: Record<ThemeName, Theme> = {
	light: {
		canvas: themeCanvas('light'),
		css: themeTokens('light')
	},
	dark: {
		canvas: themeCanvas('dark'),
		css: themeTokens('dark')
	}
};
