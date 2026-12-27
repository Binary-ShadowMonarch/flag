import { boundsOfPoints, samplePath, vec, type Box, type Vec2 } from '../../geometry/primitives';
import { circlePath, rectPath } from '../../geometry/shapes';
import type { PathCommand } from '../types';

export type BangladeshConstruction = {
	height: number;
	length: number;
	radius: number;
	centre: Vec2;
	field: PathCommand[];
	disc: PathCommand[];
	bounds: Box;
};

/** Height H = 1, length = 10/6 H (ratio 10:6). */
export const BANGLADESH_HEIGHT = 1;
export const BANGLADESH_LENGTH = BANGLADESH_HEIGHT * (10 / 6);
export const BANGLADESH_RADIUS = BANGLADESH_LENGTH / 5;
export const BANGLADESH_CENTRE_X = BANGLADESH_LENGTH * (9 / 20);

export const buildBangladeshConstruction = (): BangladeshConstruction => {
	const height = BANGLADESH_HEIGHT;
	const length = BANGLADESH_LENGTH;
	const radius = BANGLADESH_RADIUS;
	const centre = vec(BANGLADESH_CENTRE_X, height / 2);
	const field = rectPath(0, 0, length, height);
	const disc = circlePath(centre, radius);
	const bounds = boundsOfPoints(samplePath(field));
	return { height, length, radius, centre, field, disc, bounds };
};

export const bangladeshConstruction = buildBangladeshConstruction();
