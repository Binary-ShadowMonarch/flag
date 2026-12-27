import type { FlagPreview } from '../types';
import { bangladeshConstruction as bc } from './construction';

export const bangladeshPreview: FlagPreview = {
	bounds: bc.bounds,
	fills: [
		{ path: bc.field, color: 'green', layer: 20 },
		{ path: bc.disc, color: 'red', layer: 30 }
	]
};
