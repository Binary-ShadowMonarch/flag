import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { pakistanCopy } from './copy';
import { PAKISTAN_PALETTE } from './palette';
import { pakistanPreview } from './preview';

export const pakistanMeta: FlagMeta = {
	country: 'Pakistan',
	officialName: 'Islamic Republic of Pakistan',
	adopted: '1947-08-11',
	ratio: { w: 3, h: 2 },
	region: 'asia',
	difficulty: 3,
	provenance: 'law',
	source: {
		title:
			'Constituent Assembly of Pakistan Debates, 11 August 1947 — Resolution re: National Flag',
		url: 'https://www.na.gov.pk/uploads/documents/1434523779_849.pdf'
	}
};

export const pakistanBrand: FlagBrand = {
	primary: 'green',
	secondary: 'white'
};

export const pakistanIndex: FlagIndexEntry = {
	id: 'pakistan',
	meta: pakistanMeta,
	palette: PAKISTAN_PALETTE,
	brand: pakistanBrand,
	phases: pakistanCopy.phases,
	title: pakistanCopy.title,
	subtitle: pakistanCopy.subtitle,
	stepCount: 7,
	preview: pakistanPreview
};

export const flagIndex = pakistanIndex;
