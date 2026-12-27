export type ThemeName = 'light' | 'dark';

export type BaseTheme = {
	name: ThemeName;
	paper: string;
	panel: string;
	surface: string;
	ink: string;
	inkSoft: string;
	dim: string;
	canvasDim: string;
	line: string;
	lineStrong: string;
	backdrop: string;
	shadow: string;
	gridLine: string;
};

/**
 * Neutral surfaces and ink for both themes. Flag-specific accents are derived
 * from these in `accent.ts`; surfaces themselves never change per flag.
 */
export const BASE_THEMES: Record<ThemeName, BaseTheme> = {
	light: {
		name: 'light',
		paper: '#F6F1E7',
		panel: '#EFE8DA',
		surface: '#FBF8F2',
		ink: '#2A2520',
		inkSoft: '#51493F',
		dim: '#6B6257',
		canvasDim: '#8C8275',
		line: 'rgba(42, 37, 32, 0.14)',
		lineStrong: 'rgba(42, 37, 32, 0.32)',
		backdrop: 'rgba(24, 20, 16, 0.5)',
		shadow: '0 10px 28px rgba(42, 37, 32, 0.16)',
		gridLine: 'rgba(42, 37, 32, 0.055)'
	},
	dark: {
		name: 'dark',
		paper: '#1B1815',
		panel: '#1F1B17',
		surface: '#26211C',
		ink: '#F2EADB',
		inkSoft: '#D4C9B9',
		dim: '#A79C8C',
		canvasDim: '#978C7D',
		line: 'rgba(242, 234, 219, 0.13)',
		lineStrong: 'rgba(242, 234, 219, 0.32)',
		backdrop: 'rgba(0, 0, 0, 0.62)',
		shadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
		gridLine: 'rgba(242, 234, 219, 0.045)'
	}
};
