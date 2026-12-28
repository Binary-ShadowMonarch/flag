import { boundsOfPoints, samplePath, vec, type Box } from '../../geometry/primitives';
import { polygonPath, rectPath, starPolygon } from '../../geometry/shapes';
import type { PathCommand } from '../types';

export type USAConstruction = {
	height: number;
	length: number;
	stripeHeight: number;
	unionWidth: number;
	unionHeight: number;
	starOuterR: number;
	starInnerR: number;
	field: PathCommand[];
	stripes: PathCommand[][];
	union: PathCommand[];
	stars: PathCommand[][];
	bounds: Box;
};

export const USA_HEIGHT = 1;
export const USA_LENGTH = 19 / 10; // 1.9
export const USA_STRIPE_COUNT = 13;
export const USA_UNION_WIDTH = 0.76;
export const USA_UNION_HEIGHT = 7 / 13;
export const USA_STAR_OUTER_R = 0.0308;
export const USA_STAR_INNER_R = 0.01176;
export const USA_STAR_ROWS = [6, 5, 6, 5, 6, 5, 6, 5, 6];

/** Pixels per app unit in the reference render (600 px / 1.9 units). */
const USA_PX_PER_UNIT = 600 / USA_LENGTH;

/** Star centroid y positions (SVG pixels) from the reference render, row by row. */
const USA_STAR_CENTROID_Y_SVG = 17.004;
/** Vertical spacing between star rows (SVG pixels). */
const USA_STAR_ROW_SPACING_SVG = 17.004;
/** Star x positions for 6-star rows (SVG pixels). */
const USA_STAR_X_SIX_SVG = [20, 60, 100, 140, 180, 220];
/** Star x positions for 5-star rows (SVG pixels). */
const USA_STAR_X_FIVE_SVG = [40, 80, 120, 160, 200];

export const buildUSAConstruction = (): USAConstruction => {
	const height = USA_HEIGHT;
	const length = USA_LENGTH;
	const stripeHeight = height / USA_STRIPE_COUNT;

	const stripes: PathCommand[][] = [];
	for (let i = 0; i < USA_STRIPE_COUNT; i++) {
		// Stripes run top to bottom; stripe 0 is at the top.
		const y = 1 - (i + 1) * stripeHeight;
		stripes.push(rectPath(0, y, length, stripeHeight));
	}

	const union = rectPath(0, 1 - USA_UNION_HEIGHT, USA_UNION_WIDTH, USA_UNION_HEIGHT);

	const stars: PathCommand[][] = [];
	for (let row = 0; row < USA_STAR_ROWS.length; row++) {
		const ySvg = USA_STAR_CENTROID_Y_SVG + row * USA_STAR_ROW_SPACING_SVG;
		const y = 1 - ySvg / USA_PX_PER_UNIT;
		const xPositions = row % 2 === 0 ? USA_STAR_X_SIX_SVG : USA_STAR_X_FIVE_SVG;
		for (const xSvg of xPositions) {
			const x = xSvg / USA_PX_PER_UNIT;
			const centre = vec(x, y);
			const points = starPolygon(centre, USA_STAR_OUTER_R, USA_STAR_INNER_R, 5, Math.PI / 2);
			stars.push(polygonPath(points));
		}
	}

	const field = rectPath(0, 0, length, height);
	const bounds = boundsOfPoints(samplePath(field));

	return {
		height,
		length,
		stripeHeight,
		unionWidth: USA_UNION_WIDTH,
		unionHeight: USA_UNION_HEIGHT,
		starOuterR: USA_STAR_OUTER_R,
		starInnerR: USA_STAR_INNER_R,
		field,
		stripes,
		union,
		stars,
		bounds
	};
};

export const usaConstruction = buildUSAConstruction();
