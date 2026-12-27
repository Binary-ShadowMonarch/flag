import type { ThemeOverrides } from '../render/colors';

export type ThemeName = 'light' | 'dark';

export type Theme = {
	canvas: ThemeOverrides;
	css: Record<string, string>;
};

const lightCss: Record<string, string> = {
	'--paper': '#F6F1E7',
	'--panel': '#EFE8DA',
	'--surface': '#FBF8F2',
	'--ink': '#2A2520',
	'--ink-soft': '#51493F',
	'--dim': '#6B6257',
	'--line': 'rgba(42, 37, 32, 0.14)',
	'--line-strong': 'rgba(42, 37, 32, 0.32)',
	'--accent': '#C2410C',
	'--accent-ink': '#9A3412',
	'--accent-contrast': '#FFF7ED',
	'--accent-soft': 'rgba(194, 65, 12, 0.11)',
	'--backdrop': 'rgba(24, 20, 16, 0.5)',
	'--shadow': '0 10px 28px rgba(42, 37, 32, 0.16)',
	'--grid-line': 'rgba(42, 37, 32, 0.055)'
};

const darkCss: Record<string, string> = {
	'--paper': '#1B1815',
	'--panel': '#1F1B17',
	'--surface': '#26211C',
	'--ink': '#F2EADB',
	'--ink-soft': '#D4C9B9',
	'--dim': '#A79C8C',
	'--line': 'rgba(242, 234, 219, 0.13)',
	'--line-strong': 'rgba(242, 234, 219, 0.32)',
	'--accent': '#FB923C',
	'--accent-ink': '#FDBA74',
	'--accent-contrast': '#1A1206',
	'--accent-soft': 'rgba(251, 146, 60, 0.14)',
	'--backdrop': 'rgba(0, 0, 0, 0.62)',
	'--shadow': '0 12px 32px rgba(0, 0, 0, 0.5)',
	'--grid-line': 'rgba(242, 234, 219, 0.045)'
};

export const THEMES: Record<ThemeName, Theme> = {
	light: {
		canvas: {
			paper: '#F6F1E7',
			ink: '#2A2520',
			accent: '#C2410C',
			dim: '#8C8275'
		},
		css: lightCss
	},
	dark: {
		canvas: {
			paper: '#1B1815',
			ink: '#F2EADB',
			accent: '#FB923C',
			dim: '#978C7D',
			// Keep the not-yet-border white fills legible on dark paper.
			tint: '#D9A2A4'
		},
		css: darkCss
	}
};

/** Serialise the theme tokens for an inline style attribute. */
export const themeStyle = (name: ThemeName): string =>
	Object.entries(THEMES[name].css)
		.map(([key, value]) => `${key}: ${value}`)
		.join('; ');
