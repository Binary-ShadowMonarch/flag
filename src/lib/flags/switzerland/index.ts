import type { Flag } from '../types';
import { switzerlandConstruction } from './construction';
import { switzerlandCopy } from './copy';
import { switzerlandBrand, switzerlandMeta } from './meta';
import { SWITZERLAND_COLORS, SWITZERLAND_PALETTE } from './palette';
import { switzerlandSteps } from './steps';

export const switzerlandFlag: Flag = {
	id: 'switzerland',
	meta: switzerlandMeta,
	palette: SWITZERLAND_PALETTE,
	brand: switzerlandBrand,
	phases: switzerlandCopy.phases,
	copy: switzerlandCopy,
	finalizeStepId: 'step-3',
	bounds: switzerlandConstruction.bounds,
	steps: switzerlandSteps
};

export const flag = switzerlandFlag;

export { switzerlandConstruction, SWITZERLAND_COLORS, SWITZERLAND_PALETTE, switzerlandSteps };
