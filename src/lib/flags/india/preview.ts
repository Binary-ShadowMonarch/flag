import type { FlagPreview } from '../types';
import { circlePath } from '../../geometry/shapes';
import { indiaConstruction as ic } from './construction';

/** Final fills for the gallery preview, checked against frame() by the contract test. */
export const indiaPreview: FlagPreview = {
	bounds: ic.bounds,
	fills: [
		{ path: ic.green, color: 'green', layer: 1 },
		{ path: ic.white, color: 'white', layer: 2 },
		{ path: ic.saffron, color: 'saffron', layer: 3 },
		{
			path: circlePath(ic.centre, ic.rimOuter),
			color: 'navy',
			layer: 4,
			holes: [circlePath(ic.centre, ic.rimInner)]
		},
		{ path: ic.hub, color: 'navy', layer: 5 },
		...ic.spokes.map((path) => ({ path, color: 'navy', layer: 6 }))
	]
};
