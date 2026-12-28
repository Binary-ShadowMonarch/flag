import type { PaletteEntry } from '../types';

export const JAPAN_PALETTE: Record<string, PaletteEntry> = {
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The field'
	},
	red: {
		name: 'Beni red',
		hex: '#BC002D',
		source: 'approximate',
		note: 'The 1999 law as summarised in the sources gives no hex value',
		meaning: 'The sun disc'
	}
};

/** Convenience map retained for tests and construction helpers. */
export const JAPAN_COLORS = {
	white: JAPAN_PALETTE.white.hex,
	red: JAPAN_PALETTE.red.hex
} as const;
