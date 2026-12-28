import type { Flag } from '../types';
import { japanConstruction } from './construction';
import { japanCopy } from './copy';
import { japanBrand, japanMeta } from './meta';
import { JAPAN_COLORS, JAPAN_PALETTE } from './palette';
import { japanSteps } from './steps';

export const japanFlag: Flag = {
	id: 'japan',
	meta: japanMeta,
	palette: JAPAN_PALETTE,
	brand: japanBrand,
	phases: japanCopy.phases,
	copy: japanCopy,
	finalizeStepId: 'step-1',
	bounds: japanConstruction.bounds,
	steps: japanSteps
};

export const flag = japanFlag;

export { japanConstruction, JAPAN_COLORS, JAPAN_PALETTE, japanSteps };
