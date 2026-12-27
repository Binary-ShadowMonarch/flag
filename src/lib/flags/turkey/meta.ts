import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { turkeyCopy } from './copy';
import { TURKEY_PALETTE } from './palette';
import { turkeyPreview } from './preview';

export const turkeyMeta: FlagMeta = {
	country: 'Türkiye',
	officialName: 'Republic of Türkiye',
	adopted: '1983-09-22',
	ratio: { w: 3, h: 2 },
	region: 'asia',
	difficulty: 2,
	provenance: 'law',
	source: {
		title: 'Türk Bayrağı Kanunu (Kanun No. 2893) ve Türk Bayrağı Tüzüğü',
		url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2893.pdf'
	},
	secondarySources: [
		{
			title: 'Türk Bayrağı Tüzüğü (Bakanlar Kurulu Kararı 85/9034)',
			url: 'https://www.mevzuat.gov.tr/MevzuatMetin/2.5.859034.pdf'
		}
	]
};

export const turkeyBrand: FlagBrand = {
	primary: 'red',
	secondary: 'white'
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
