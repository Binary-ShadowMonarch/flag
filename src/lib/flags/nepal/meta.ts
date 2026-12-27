import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { nepalCopy } from './copy';
import { NEPAL_PALETTE } from './palette';
import { nepalPreview } from './preview';

export const nepalMeta: FlagMeta = {
	country: 'Nepal',
	officialName: 'Federal Democratic Republic of Nepal',
	adopted: '1962-12-16',
	ratio: { w: 1, h: 1.2190103 },
	region: 'asia',
	difficulty: 3,
	provenance: 'law',
	source: {
		title: 'Constitution of Nepal, Schedule-1 (Relating to Article 5)',
		url: 'https://lawcommission.gov.np/en/archives/821/'
	}
};

export const nepalBrand: FlagBrand = {
	primary: 'crimson',
	secondary: 'blue'
};

export const nepalIndex: FlagIndexEntry = {
	id: 'nepal',
	meta: nepalMeta,
	palette: NEPAL_PALETTE,
	brand: nepalBrand,
	phases: nepalCopy.phases,
	title: nepalCopy.title,
	subtitle: nepalCopy.subtitle,
	stepCount: 24,
	preview: nepalPreview
};

export const flagIndex = nepalIndex;
