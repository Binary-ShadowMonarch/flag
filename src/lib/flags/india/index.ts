import type { Flag } from '../types';
import { indiaConstruction } from './construction';
import { indiaCopy } from './copy';
import { indiaBrand, indiaMeta } from './meta';
import { INDIA_COLORS, INDIA_PALETTE } from './palette';
import { indiaSteps } from './steps';

export const indiaFlag: Flag = {
	id: 'india',
	meta: indiaMeta,
	palette: INDIA_PALETTE,
	brand: indiaBrand,
	phases: indiaCopy.phases,
	copy: indiaCopy,
	finalizeStepId: 'step-6',
	bounds: indiaConstruction.bounds,
	steps: indiaSteps
};

export const flag = indiaFlag;

export { indiaConstruction, INDIA_COLORS, INDIA_PALETTE, indiaSteps };
