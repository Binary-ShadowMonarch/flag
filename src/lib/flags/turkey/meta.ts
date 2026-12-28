import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { turkeyCopy } from './copy';
import { TURKEY_PALETTE } from './palette';
import { turkeyPreview } from './preview';

export const turkeyMeta: FlagMeta = {
	country: 'Turkey',
	officialName: 'Turk Bayragi',
	adopted: '1936-05-29',
	ratio: { w: 3, h: 2 },
	region: 'europe',
	difficulty: 3,
	provenance: 'law',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Turkish Flag Law No. 2893',
			url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.2893.pdf',
			kind: 'primary',
			note: 'Official text; the dimension values here were taken from the secondary sources below'
		},
		{
			title: 'Flag of Turkey: dimension table',
			url: 'https://en.wikipedia.org/wiki/Flag_of_Turkey',
			kind: 'secondary'
		},
		{
			title: 'Flags of the World construction notes',
			url: 'https://www.crwflags.com/fotw/flags/tr.html',
			kind: 'secondary'
		}
	]
};

export const turkeyBrand: FlagBrand = {
	primary: 'red'
};

export const turkeyIndex: FlagIndexEntry = {
	id: 'turkey',
	meta: turkeyMeta,
	palette: TURKEY_PALETTE,
	brand: turkeyBrand,
	phases: turkeyCopy.phases,
	title: turkeyCopy.title,
	subtitle: turkeyCopy.subtitle,
	stepCount: 7,
	preview: turkeyPreview
};

export const flagIndex = turkeyIndex;
