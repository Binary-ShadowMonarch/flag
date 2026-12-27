import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { japanCopy } from './copy';
import { JAPAN_PALETTE } from './palette';
import { japanPreview } from './preview';

export const japanMeta: FlagMeta = {
	country: 'Japan',
	officialName: 'Japan',
	adopted: '1999-08-13',
	ratio: { w: 3, h: 2 },
	region: 'asia',
	difficulty: 1,
	provenance: 'law',
	source: {
		title: 'Act on National Flag and Anthem (Act No. 127 of 1999)',
		url: 'https://laws.e-gov.go.jp/law/411AC0000000127'
	}
};

export const japanBrand: FlagBrand = {
	primary: 'red',
	secondary: 'white'
};

export const japanIndex: FlagIndexEntry = {
	id: 'japan',
	meta: japanMeta,
	palette: JAPAN_PALETTE,
	brand: japanBrand,
	phases: japanCopy.phases,
	title: japanCopy.title,
	subtitle: japanCopy.subtitle,
	stepCount: 6,
	preview: japanPreview
};

export const flagIndex = japanIndex;
