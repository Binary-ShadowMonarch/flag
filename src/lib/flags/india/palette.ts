import type { PaletteEntry } from '../types';

export const INDIA_PALETTE: Record<string, PaletteEntry> = {
	saffron: {
		name: 'Saffron',
		hex: '#FF671F',
		source: 'approximate',
		meaning: 'The top band'
	},
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The middle band'
	},
	green: {
		name: 'Green',
		hex: '#046A38',
		source: 'approximate',
		meaning: 'The bottom band'
	},
	navy: {
		name: 'Navy blue',
		hex: '#06038D',
		source: 'approximate',
		meaning: 'The Ashoka Chakra wheel'
	}
};

/** Convenience map retained for tests and construction helpers. */
export const INDIA_COLORS = {
	saffron: INDIA_PALETTE.saffron.hex,
	white: INDIA_PALETTE.white.hex,
	green: INDIA_PALETTE.green.hex,
	navy: INDIA_PALETTE.navy.hex
} as const;
