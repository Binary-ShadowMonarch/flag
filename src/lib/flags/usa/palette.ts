import type { PaletteEntry } from '../types';

export const USA_PALETTE: Record<string, PaletteEntry> = {
	red: {
		name: 'Old Glory red',
		hex: '#B31942',
		source: 'approximate',
		meaning: 'The stripes'
	},
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The stripes and stars'
	},
	blue: {
		name: 'Old Glory blue',
		hex: '#0A3161',
		source: 'approximate',
		meaning: 'The union'
	}
};

/** Convenience map retained for tests and construction helpers. */
export const USA_COLORS = {
	red: USA_PALETTE.red.hex,
	white: USA_PALETTE.white.hex,
	blue: USA_PALETTE.blue.hex
} as const;
