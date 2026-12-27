import type { PaletteEntry } from '../types';

export const JAPAN_PALETTE: Record<string, PaletteEntry> = {
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'law',
		meaning: 'The field (地), named white by Schedule item 2'
	},
	red: {
		name: 'Red',
		hex: '#BC002D',
		source: 'approximate',
		meaning:
			'The sun disc (日章), named red by Schedule item 2; the hex approximates the customary dye'
	}
};

/** Convenience map retained for tests and construction helpers. */
export const JAPAN_COLORS = {
	white: JAPAN_PALETTE.white.hex,
	red: JAPAN_PALETTE.red.hex
} as const;
