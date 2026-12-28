import type { Flag } from '../types';
import { usaConstruction } from './construction';
import { usaCopy } from './copy';
import { usaBrand, usaMeta } from './meta';
import { USA_COLORS, USA_PALETTE } from './palette';
import { usaSteps } from './steps';

export const usaFlag: Flag = {
	id: 'usa',
	meta: usaMeta,
	palette: USA_PALETTE,
	brand: usaBrand,
	phases: usaCopy.phases,
	copy: usaCopy,
	finalizeStepId: 'step-4',
	bounds: usaConstruction.bounds,
	steps: usaSteps
};

export const flag = usaFlag;

export { usaConstruction, USA_COLORS, USA_PALETTE, usaSteps };
