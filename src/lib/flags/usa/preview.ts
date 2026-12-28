import type { FlagPreview } from '../types';
import { usaConstruction as uc } from './construction';

/** Final fills for the gallery preview, checked against frame() by the contract test. */
export const usaPreview: FlagPreview = {
	bounds: uc.bounds,
	fills: [
		...uc.stripes.map((path, index) => ({
			path,
			color: index % 2 === 0 ? 'red' : 'white',
			layer: index + 1
		})),
		{ path: uc.union, color: 'blue', layer: 14 },
		...uc.stars.map((path, index) => ({
			path,
			color: 'white',
			layer: 15 + index
		}))
	]
};
