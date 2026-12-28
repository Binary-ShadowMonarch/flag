import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { japanCopy } from './copy';
import { JAPAN_PALETTE } from './palette';
import { japanPreview } from './preview';

export const japanMeta: FlagMeta = {
	country: 'Japan',
	officialName: 'Nisshoki',
	adopted: '1999-08-13',
	ratio: { w: 3, h: 2 },
	region: 'asia',
	difficulty: 1,
	provenance: 'law',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Cabinet Office: National Flag and National Anthem',
			url: 'https://www.cao.go.jp/en/flag_anthem',
			kind: 'government'
		},
		{
			title: 'Act on National Flag and Anthem (summary)',
			url: 'https://en.wikipedia.org/wiki/Act_on_National_Flag_and_Anthem',
			kind: 'secondary'
		}
	]
};

export const japanBrand: FlagBrand = {
	primary: 'red'
};

export const japanIndex: FlagIndexEntry = {
	id: 'japan',
	meta: japanMeta,
	palette: JAPAN_PALETTE,
	brand: japanBrand,
	phases: japanCopy.phases,
	title: japanCopy.title,
	subtitle: japanCopy.subtitle,
	stepCount: 3,
	preview: japanPreview
};

export const flagIndex = japanIndex;
