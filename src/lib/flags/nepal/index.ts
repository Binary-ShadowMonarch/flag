import type { Flag } from '../types';
import { nepalConstruction } from './construction';
import { NEPAL_COLORS } from './palette';
import { nepalSteps } from './steps';

export const nepalFlag: Flag = {
	id: 'nepal',
	name: 'Flag of Nepal',
	source: {
		title: 'Constitution of Nepal, Schedule-1 (Relating to Article 5)',
		url: 'https://lawcommission.gov.np/en/archives/821/'
	},
	colors: { ...NEPAL_COLORS },
	bounds: nepalConstruction.bounds,
	steps: nepalSteps
};

export { nepalConstruction, NEPAL_COLORS, nepalSteps };
