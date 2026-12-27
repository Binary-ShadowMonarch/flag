import { circlePath, polygonPath } from '../../geometry/shapes';
import type { FlagPreview } from '../types';
import { nepalConstruction as nc } from './construction';

/**
 * Final fills for the gallery preview. Kept in draw order and checked against
 * frame() in the registry contract test so it cannot drift from the steps.
 */
export const nepalPreview: FlagPreview = {
	bounds: nc.bounds,
	fills: [
		{ path: polygonPath(nc.border), color: 'blue', layer: 10 },
		{ path: polygonPath(nc.body), color: 'crimson', layer: 20 },
		...nc.moonTriangles.map((triangle) => ({
			path: polygonPath(triangle),
			color: 'white',
			layer: 30
		})),
		{ path: circlePath(nc.moonDisc.c, nc.moonDisc.r), color: 'white', layer: 30 },
		{ path: nc.crescent, color: 'white', layer: 30 },
		...nc.sunTriangles.map((triangle) => ({
			path: polygonPath(triangle),
			color: 'white',
			layer: 30
		})),
		{ path: polygonPath(nc.sunStar), color: 'white', layer: 30 }
	]
};
