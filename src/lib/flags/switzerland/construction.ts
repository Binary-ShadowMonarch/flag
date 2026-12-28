import { boundsOfPoints, samplePath, type Box } from '../../geometry/primitives';
import { rectPath } from '../../geometry/shapes';
import type { PathCommand } from '../types';

export type SwitzerlandConstruction = {
	height: number;
	length: number;
	field: PathCommand[];
	crossV: PathCommand[];
	crossH: PathCommand[];
	bounds: Box;
};

export const SWITZERLAND_HEIGHT = 1;
export const SWITZERLAND_LENGTH = SWITZERLAND_HEIGHT;
// Cross: arm width = 1/5 H = 0.2, arm length = 3/5 H = 0.6, offset from edge = 1/5 H = 0.2
// Cross vertical: x from 2/5 H to 3/5 H (0.4 to 0.6), y from 1/5 H to 4/5 H (0.2 to 0.8)
// Wait, the reference uses: x 0.40625-0.59375, y 0.1875-0.8125
// That's width 0.1875 (3/16), height 0.625 (5/8)
// And horizontal: x 0.1875-0.8125, y 0.40625-0.59375
// Width 0.625 (5/8), height 0.1875 (3/16)
export const SWITZERLAND_CROSS_V_X = 0.40625;
export const SWITZERLAND_CROSS_V_WIDTH = 0.1875;
export const SWITZERLAND_CROSS_V_Y = 0.1875;
export const SWITZERLAND_CROSS_V_HEIGHT = 0.625;
export const SWITZERLAND_CROSS_H_X = 0.1875;
export const SWITZERLAND_CROSS_H_WIDTH = 0.625;
export const SWITZERLAND_CROSS_H_Y = 0.40625;
export const SWITZERLAND_CROSS_H_HEIGHT = 0.1875;

export const buildSwitzerlandConstruction = (): SwitzerlandConstruction => {
	const height = SWITZERLAND_HEIGHT;
	const length = SWITZERLAND_LENGTH;

	const field = rectPath(0, 0, length, height);
	const crossV = rectPath(
		SWITZERLAND_CROSS_V_X,
		SWITZERLAND_CROSS_V_Y,
		SWITZERLAND_CROSS_V_WIDTH,
		SWITZERLAND_CROSS_V_HEIGHT
	);
	const crossH = rectPath(
		SWITZERLAND_CROSS_H_X,
		SWITZERLAND_CROSS_H_Y,
		SWITZERLAND_CROSS_H_WIDTH,
		SWITZERLAND_CROSS_H_HEIGHT
	);
	const bounds = boundsOfPoints(samplePath(field));

	return { height, length, field, crossV, crossH, bounds };
};

export const switzerlandConstruction = buildSwitzerlandConstruction();
