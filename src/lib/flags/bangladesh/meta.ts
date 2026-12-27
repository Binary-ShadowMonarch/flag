import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { bangladeshCopy } from './copy';
import { BANGLADESH_PALETTE } from './palette';
import { bangladeshPreview } from './preview';

export const bangladeshMeta: FlagMeta = {
	country: 'Bangladesh',
	officialName: 'People’s Republic of Bangladesh',
	adopted: '1972',
	ratio: { w: 10, h: 6 },
	region: 'asia',
	difficulty: 1,
	provenance: 'regulation',
	source: {
		title: 'People’s Republic of Bangladesh Flag Rules, 1972 (Cabinet Division)',
		url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-cabinet/2024/12/46535d5fc16448cbac818989258f4562.pdf'
	}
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
	stepCount: 6,
	preview: bangladeshPreview
};

export const flagIndex = bangladeshIndex;
