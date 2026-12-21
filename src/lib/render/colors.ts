import type { Flag } from '../flags/types';
import type { DisplayItem } from '../player/types-public';

export type RenderColors = {
	crimson: string;
	blue: string;
	white: string;
	paper: string;
	ink: string;
	accent: string;
	dim: string;
	tint: string;
};

export type ThemeOverrides = Partial<
	Pick<RenderColors, 'paper' | 'ink' | 'accent' | 'dim' | 'tint'>
>;

export const DEFAULT_THEME: Pick<RenderColors, 'paper' | 'ink' | 'accent' | 'dim'> = {
	paper: '#F6F1E7',
	ink: '#2A2520',
	accent: '#C2410C',
	dim: '#8C8275'
};

const parseHex = (hex: string): [number, number, number] => {
	const clean = hex.replace('#', '');
	const expanded =
		clean.length === 3
			? clean
					.split('')
					.map((c) => c + c)
					.join('')
			: clean.padEnd(6, '0').slice(0, 6);
	return [
		parseInt(expanded.slice(0, 2), 16),
		parseInt(expanded.slice(2, 4), 16),
		parseInt(expanded.slice(4, 6), 16)
	];
};

const toHex = (n: number) =>
	Math.round(Math.min(255, Math.max(0, n)))
		.toString(16)
		.padStart(2, '0');

export const mixHex = (a: string, b: string, amountOfA: number): string => {
	const [r1, g1, b1] = parseHex(a);
	const [r2, g2, b2] = parseHex(b);
	const t = Math.min(1, Math.max(0, amountOfA));
	return `#${toHex(r1 * t + r2 * (1 - t))}${toHex(g1 * t + g2 * (1 - t))}${toHex(b1 * t + b2 * (1 - t))}`;
};

export const resolveColors = (flag: Flag, theme?: ThemeOverrides): RenderColors => {
	const crimson = flag.colors.crimson ?? '#DC143C';
	const blue = flag.colors.blue ?? '#003893';
	const white = flag.colors.white ?? '#FFFFFF';
	const paper = theme?.paper ?? DEFAULT_THEME.paper;
	return {
		crimson,
		blue,
		white,
		paper,
		ink: theme?.ink ?? DEFAULT_THEME.ink,
		accent: theme?.accent ?? DEFAULT_THEME.accent,
		dim: theme?.dim ?? DEFAULT_THEME.dim,
		tint: theme?.tint ?? mixHex(crimson, paper, 0.22)
	};
};

export const fillColor = (token: string, colors: RenderColors, tinted: boolean): string => {
	if (token === 'white') return tinted ? colors.tint : colors.white;
	if (token === 'crimson') return colors.crimson;
	if (token === 'blue') return colors.blue;
	if (token === 'paper') return colors.paper;
	if (token === 'ink') return colors.ink;
	if (token === 'accent') return colors.accent;
	if (token === 'tint') return colors.tint;
	if (token === 'dim') return colors.dim;
	return colors.ink;
};

export const strokeColor = (item: DisplayItem, colors: RenderColors): string => {
	if (item.emphasis === 'current' || item.emphasis === 'highlight') return colors.accent;
	if (item.emphasis === 'dim') return colors.dim;
	if (item.emphasis === 'normal' && item.role === 'outline') return colors.dim;
	return colors.ink;
};

export const strokeWidth = (item: DisplayItem): number => {
	if (item.emphasis === 'current') return 3.4;
	if (item.emphasis === 'highlight') return 3;
	if (item.emphasis === 'dim') return 1.35;
	if (item.role === 'outline') return 2.4;
	if (item.role === 'final') return 2.4;
	return 2;
};

export const pointColor = (item: DisplayItem, colors: RenderColors): string => {
	if (item.emphasis === 'current' || item.emphasis === 'highlight') return colors.accent;
	if (item.emphasis === 'dim') return colors.dim;
	return colors.ink;
};

export const labelColor = (item: DisplayItem, colors: RenderColors): string => {
	if (item.emphasis === 'current' || item.emphasis === 'highlight') return colors.accent;
	if (item.emphasis === 'dim') return colors.dim;
	return colors.ink;
};
