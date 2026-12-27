import type { FlagPreview } from '../types';
import { turkeyConstruction as tc } from './construction';

export const turkeyPreview: FlagPreview = {
	bounds: tc.bounds,
	fills: [
		{ path: tc.field, color: 'red', layer: 10 },
		{ path: tc.hemPath, color: 'white', layer: 20 },
		{ path: tc.outerPath, color: 'white', layer: 30 },
		{ path: tc.innerPath, color: 'red', layer: 40 },
		{ path: tc.starPath, color: 'white', layer: 50 }
	]
};
