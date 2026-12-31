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
// 32-unit grid: arms 6 wide and 7 long, margin 6, total span 20.
export const SWITZERLAND_GRID_UNITS = 32;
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
