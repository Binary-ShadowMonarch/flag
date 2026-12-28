import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { pakistanCopy } from './copy';
import { PAKISTAN_PALETTE } from './palette';
import { pakistanPreview } from './preview';

export const pakistanMeta: FlagMeta = {
	country: 'Pakistan',
	officialName: 'National Flag of the Islamic Republic of Pakistan',
	adopted: '1947-08-11',
	ratio: { w: 3, h: 2 },
	region: 'asia',
	difficulty: 3,
	provenance: 'regulation',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Cabinet Division flag instructions, 31 Dec 2025, paragraphs 41 and 42',
			url: 'https://cabinet.gov.pk/SiteImage/Policy/Notification%20Flag%20Rules%2031-12-2025-N.pdf',
			kind: 'primary',
			note: 'The published text omits the sentence giving the outer arc radius'
		},
		{
			title: 'Flag of Pakistan: construction',
			url: 'https://en.wikipedia.org/wiki/Flag_of_Pakistan',
			kind: 'secondary',
			note: 'Gives radii 3/10 and 11/40'
		},
		{
			title: 'Flags of the World construction sheet',
			url: 'https://crwflags.com/fotw/Flags/pk.html',
			kind: 'secondary'
		}
	]
};

export const pakistanBrand: FlagBrand = {
	primary: 'green'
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
