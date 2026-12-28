import type { PaletteEntry } from '../types';

export const BANGLADESH_PALETTE: Record<string, PaletteEntry> = {
	green: {
		name: 'Bottle green',
		hex: '#006A4E',
		source: 'approximate',
		meaning: 'The green field'
	},
	red: {
		name: 'Red',
		hex: '#F42A41',
		source: 'approximate',
		meaning: 'The red disc'
	}
};

export const BANGLADESH_COLORS = {
	green: BANGLADESH_PALETTE.green.hex,
	red: BANGLADESH_PALETTE.red.hex
} as const;
