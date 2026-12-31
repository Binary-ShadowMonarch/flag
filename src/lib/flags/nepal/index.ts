import type { Flag } from '../types';
import { nepalConstruction } from './construction';
import { nepalCopy } from './copy';
import { nepalBrand, nepalMeta } from './meta';
import { NEPAL_COLORS, NEPAL_PALETTE } from './palette';
import { nepalSteps } from './steps';

export const nepalFlag: Flag = {
	id: 'nepal',
	meta: nepalMeta,
	palette: NEPAL_PALETTE,
	brand: nepalBrand,
	phases: nepalCopy.phases,
	copy: nepalCopy,
	finalizeStepId: 'step-23',
	tintWhiteOnPaper: true,
	bounds: nepalConstruction.bounds,
	steps: nepalSteps
};

export const flag = nepalFlag;

export { nepalConstruction, NEPAL_COLORS, NEPAL_PALETTE, nepalSteps };
