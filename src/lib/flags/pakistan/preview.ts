import type { FlagPreview } from '../types';
import { pakistanConstruction as pc } from './construction';

export const pakistanPreview: FlagPreview = {
	bounds: pc.bounds,
	fills: [
		{ path: pc.whiteField, color: 'white', layer: 10 },
		{ path: pc.greenField, color: 'green', layer: 20 },
		{ path: pc.crescentPath, color: 'white', layer: 30 },
		{ path: pc.starPath, color: 'white', layer: 40 }
	]
};
