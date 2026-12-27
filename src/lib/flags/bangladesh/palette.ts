import type { PaletteEntry } from '../types';

export const BANGLADESH_PALETTE: Record<string, PaletteEntry> = {
	green: {
		name: 'Bottle green',
		hex: '#006A4E',
		source: 'approximate',
		meaning:
			'The green field; the Rules name Procion Brilliant Green H-2RS, 50 parts per 1000, without a hex value'
	},
	red: {
		name: 'Red',
		hex: '#F42A41',
		source: 'approximate',
		meaning:
			'The red circle; the Rules name Procion Brilliant Orange H-2RS, 60 parts per 1000, without a hex value'
	}
};

export const BANGLADESH_COLORS = {
	green: BANGLADESH_PALETTE.green.hex,
	red: BANGLADESH_PALETTE.red.hex
} as const;
