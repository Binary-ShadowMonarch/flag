import type { Flag } from '../types';
import { turkeyConstruction } from './construction';
import { turkeyCopy } from './copy';
import { turkeyBrand, turkeyMeta } from './meta';
import { TURKEY_COLORS, TURKEY_PALETTE } from './palette';
import { turkeySteps } from './steps';

export const turkeyFlag: Flag = {
	id: 'turkey',
	meta: turkeyMeta,
	palette: TURKEY_PALETTE,
	brand: turkeyBrand,
	phases: turkeyCopy.phases,
	copy: turkeyCopy,
	finalizeStepId: 'step-7',
	bounds: turkeyConstruction.bounds,
	steps: turkeySteps
};

export const flag = turkeyFlag;

export { turkeyConstruction, TURKEY_COLORS, TURKEY_PALETTE, turkeySteps };
