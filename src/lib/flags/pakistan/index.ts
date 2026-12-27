import type { Flag } from '../types';
import { pakistanConstruction } from './construction';
import { pakistanCopy } from './copy';
import { pakistanBrand, pakistanMeta } from './meta';
import { PAKISTAN_COLORS, PAKISTAN_PALETTE } from './palette';
import { pakistanSteps } from './steps';

export const pakistanFlag: Flag = {
	id: 'pakistan',
	meta: pakistanMeta,
	palette: PAKISTAN_PALETTE,
	brand: pakistanBrand,
	phases: pakistanCopy.phases,
	copy: pakistanCopy,
	finalizeStepId: 'step-7',
	bounds: pakistanConstruction.bounds,
	steps: pakistanSteps
};

export const flag = pakistanFlag;

export { pakistanConstruction, PAKISTAN_COLORS, PAKISTAN_PALETTE, pakistanSteps };
