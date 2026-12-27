import type { FlagPreview } from '../types';
import { japanConstruction as jc } from './construction';

/** Final fills for the gallery preview, checked against frame() by the contract test. */
export const japanPreview: FlagPreview = {
	bounds: jc.bounds,
	fills: [
		{ path: jc.field, color: 'white', layer: 20 },
		{ path: jc.disc, color: 'red', layer: 30 }
	]
};
