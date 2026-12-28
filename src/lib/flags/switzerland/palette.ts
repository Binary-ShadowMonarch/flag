import type { PaletteEntry } from '../types';

export const SWITZERLAND_PALETTE: Record<string, PaletteEntry> = {
	red: {
		name: 'Red',
		hex: '#FF0000',
		source: 'law',
		meaning: 'The field'
	},
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The cross'
	}
};

/** Convenience map retained for tests and construction helpers. */
export const SWITZERLAND_COLORS = {
	red: SWITZERLAND_PALETTE.red.hex,
	white: SWITZERLAND_PALETTE.white.hex
} as const;
