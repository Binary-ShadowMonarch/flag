import type { FlagPreview } from '../types';
import { switzerlandConstruction as sc } from './construction';

/** Final fills for the gallery preview, checked against frame() by the contract test. */
export const switzerlandPreview: FlagPreview = {
	bounds: sc.bounds,
	fills: [
		{ path: sc.field, color: 'red', layer: 1 },
		{ path: sc.crossV, color: 'white', layer: 2 },
		{ path: sc.crossH, color: 'white', layer: 3 }
	]
};
