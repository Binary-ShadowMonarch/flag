import type { Flag } from '../types';
import { bangladeshConstruction } from './construction';
import { bangladeshCopy } from './copy';
import { bangladeshBrand, bangladeshMeta } from './meta';
import { BANGLADESH_COLORS, BANGLADESH_PALETTE } from './palette';
import { bangladeshSteps } from './steps';

export const bangladeshFlag: Flag = {
	id: 'bangladesh',
	meta: bangladeshMeta,
	palette: BANGLADESH_PALETTE,
	brand: bangladeshBrand,
	phases: bangladeshCopy.phases,
	copy: bangladeshCopy,
	finalizeStepId: 'step-5',
	bounds: bangladeshConstruction.bounds,
	steps: bangladeshSteps
};

export const flag = bangladeshFlag;

export { bangladeshConstruction, BANGLADESH_COLORS, BANGLADESH_PALETTE, bangladeshSteps };
