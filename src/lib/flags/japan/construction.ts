import { boundsOfPoints, samplePath, vec, type Box, type Vec2 } from '../../geometry/primitives';
import { circlePath, rectPath } from '../../geometry/shapes';
import type { PathCommand } from '../types';

export type JapanConstruction = {
	height: number;
	width: number;
	discDiameter: number;
	discRadius: number;
	centre: Vec2;
	field: PathCommand[];
	disc: PathCommand[];
	bounds: Box;
};

/**
 * The Act's Schedule fixes only two proportions: the height is 2/3 of the
 * width, and the sun's diameter is 3/5 of the height, centred on the flag.
 * H = 1 is the hoist height, origin bottom-left, y up.
 */
export const JAPAN_HEIGHT = 1;
export const JAPAN_WIDTH = JAPAN_HEIGHT * (3 / 2);
export const JAPAN_DISC_DIAMETER = JAPAN_HEIGHT * (3 / 5);
export const JAPAN_DISC_RADIUS = JAPAN_DISC_DIAMETER / 2;

export const buildJapanConstruction = (): JapanConstruction => {
	const height = JAPAN_HEIGHT;
	const width = JAPAN_WIDTH;
	const discDiameter = JAPAN_DISC_DIAMETER;
	const discRadius = JAPAN_DISC_RADIUS;
	const centre = vec(width / 2, height / 2);
	const field = rectPath(0, 0, width, height);
	const disc = circlePath(centre, discRadius);
	const bounds = boundsOfPoints(samplePath(field));

	return { height, width, discDiameter, discRadius, centre, field, disc, bounds };
};

export const japanConstruction = buildJapanConstruction();
