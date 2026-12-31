import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { bangladeshCopy } from './copy';
import { BANGLADESH_PALETTE } from './palette';
import { bangladeshPreview } from './preview';

export const bangladeshMeta: FlagMeta = {
	country: 'Bangladesh',
	officialName: "National Flag of the People's Republic of Bangladesh",
	adopted: '1972-01',
	ratio: { w: 10, h: 6 },
	region: 'asia',
	difficulty: 1,
	provenance: 'regulation',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Flag Rules 1972, as transcribed by Flags of the World',
			url: 'https://crwflags.com/FotW/Flags/bd.html',
			kind: 'secondary'
		},
		{
			title: 'Flag of Bangladesh',
			url: 'https://en.wikipedia.org/wiki/Flag_of_Bangladesh',
			kind: 'secondary'
		}
	]
};

export const bangladeshBrand: FlagBrand = {
	primary: 'green',
	secondary: 'red'
};

export const bangladeshIndex: FlagIndexEntry = {
	id: 'bangladesh',
	meta: bangladeshMeta,
	palette: BANGLADESH_PALETTE,
	brand: bangladeshBrand,
	phases: bangladeshCopy.phases,
	title: bangladeshCopy.title,
	subtitle: bangladeshCopy.subtitle,
	stepCount: 5,
	preview: bangladeshPreview
};

export const flagIndex = bangladeshIndex;
