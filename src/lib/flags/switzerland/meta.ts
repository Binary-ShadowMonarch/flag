import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { switzerlandCopy } from './copy';
import { SWITZERLAND_PALETTE } from './palette';
import { switzerlandPreview } from './preview';

export const switzerlandMeta: FlagMeta = {
	country: 'Switzerland',
	officialName: 'Swiss flag',
	adopted: '2017-01-01',
	ratio: { w: 1, h: 1 },
	region: 'europe',
	difficulty: 1,
	provenance: 'law',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Coat of Arms Protection Act, SR 232.21',
			url: 'https://www.fedlex.admin.ch/eli/cc/2013/376/en',
			kind: 'primary'
		},
		{
			title: 'Flag of Switzerland: unit grid',
			url: 'https://en.wikipedia.org/wiki/Flag_of_Switzerland',
			kind: 'secondary'
		}
	]
};

export const switzerlandBrand: FlagBrand = {
	primary: 'red'
};

export const switzerlandIndex: FlagIndexEntry = {
	id: 'switzerland',
	meta: switzerlandMeta,
	palette: SWITZERLAND_PALETTE,
	brand: switzerlandBrand,
	phases: switzerlandCopy.phases,
	title: switzerlandCopy.title,
	subtitle: switzerlandCopy.subtitle,
	stepCount: 5,
	preview: switzerlandPreview
};

export const flagIndex = switzerlandIndex;
