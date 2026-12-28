import type { PaletteEntry } from '../types';

export const TURKEY_PALETTE: Record<string, PaletteEntry> = {
	red: {
		name: 'Red',
		hex: '#E30A17',
		source: 'approximate',
		meaning: 'The red field (al); the Law names the colour but gives no numerical value'
	},
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The white crescent, star and hoist hem (beyaz) named by the Law and Regulation'
	}
};

export const TURKEY_COLORS = {
	red: TURKEY_PALETTE.red.hex,
	white: TURKEY_PALETTE.white.hex
} as const;
