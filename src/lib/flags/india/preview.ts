import type { FlagPreview } from '../types';
import { circlePath, polygonPath } from '../../geometry/shapes';
import { polar, vec } from '../../geometry/primitives';
import { indiaConstruction as ic } from './construction';

const GALLERY_SPOKE_COUNT = 12;
const GALLERY_SPOKE_HALF_WIDTH = 0.0065;

const gallerySpoke = (angle: number) => {
	const inner = ic.hubRadius * 0.7;
	const outer = ic.rimInner + (ic.rimOuter - ic.rimInner) * 0.5;
	const perpX = -Math.sin(angle) * GALLERY_SPOKE_HALF_WIDTH;
	const perpY = Math.cos(angle) * GALLERY_SPOKE_HALF_WIDTH;
	const corner = (radius: number, sign: 1 | -1) => {
		const radial = polar(ic.centre, radius, angle);
		return vec(radial.x + perpX * sign, radial.y + perpY * sign);
	};
	return polygonPath([corner(inner, -1), corner(outer, -1), corner(outer, 1), corner(inner, 1)]);
};

// At card scale the exact 24 overlapping blades merge into a dot. A twelve-spoke
// wheel with straight bars keeps the rim, hub and spokes legible while `indiaPreview`
// remains the exact final-frame contract.
export const indiaGalleryPreview: FlagPreview = {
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
		...Array.from({ length: GALLERY_SPOKE_COUNT }, (_, index) => {
			const angle = Math.PI / 2 + (index * Math.PI * 2) / GALLERY_SPOKE_COUNT;
			return { path: gallerySpoke(angle), color: 'navy', layer: 6 };
		})
	]
};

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
