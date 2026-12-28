import type { PaletteEntry } from '../types';

export const PAKISTAN_PALETTE: Record<string, PaletteEntry> = {
	green: {
		name: 'Dark green',
		hex: '#01411C',
		source: 'approximate',
		meaning:
			'The dark green field of the green portion; the Resolution names the colour without a hex value'
	},
	white: {
		name: 'White',
		hex: '#FFFFFF',
		source: 'approximate',
		meaning: 'The white hoist bar, crescent and five-pointed heraldic star named by the Resolution'
	}
};

export const PAKISTAN_COLORS = {
	green: PAKISTAN_PALETTE.green.hex,
	white: PAKISTAN_PALETTE.white.hex
} as const;
