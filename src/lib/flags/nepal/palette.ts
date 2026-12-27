import type { PaletteEntry } from '../types';

export const NEPAL_PALETTE: Record<string, PaletteEntry> = {
	crimson: {
		name: 'Crimson',
		hex: '#DC143C',
		source: 'approximate',
		meaning: 'The crimson field of the flag'
	},
	blue: {
		name: 'Blue',
		hex: '#003893',
		source: 'approximate',
		meaning: 'The blue border'
	},
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The moon and sun'
	}
};

/** Convenience map retained for tests and construction helpers. */
export const NEPAL_COLORS = {
	crimson: NEPAL_PALETTE.crimson.hex,
	blue: NEPAL_PALETTE.blue.hex,
	white: NEPAL_PALETTE.white.hex
} as const;
