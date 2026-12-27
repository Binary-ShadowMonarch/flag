import type { Flag } from '../flags/types';
import type { DisplayItem } from '../player/types-public';
import { mixHex } from '../color';

export type RenderColors = {
	palette: Record<string, string>;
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

export const resolveColors = (flag: Flag, theme?: ThemeOverrides): RenderColors => {
	const palette: Record<string, string> = {};
	for (const [key, entry] of Object.entries(flag.palette)) {
		palette[key] = entry.hex;
	}
	const primary =
		palette[flag.brand.primary] ??
		(flag.brand.secondary ? palette[flag.brand.secondary] : undefined) ??
		DEFAULT_THEME.ink;
	const paper = theme?.paper ?? DEFAULT_THEME.paper;
	return {
		palette,
		paper,
		ink: theme?.ink ?? DEFAULT_THEME.ink,
		accent: theme?.accent ?? DEFAULT_THEME.accent,
		dim: theme?.dim ?? DEFAULT_THEME.dim,
		tint: theme?.tint ?? mixHex(primary, paper, 0.22)
	};
};

export const fillColor = (token: string, colors: RenderColors, tinted: boolean): string => {
	if (tinted) return colors.tint;
	if (token in colors.palette) return colors.palette[token];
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
