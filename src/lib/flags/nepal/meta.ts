import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { nepalCopy } from './copy';
import { NEPAL_PALETTE } from './palette';
import { nepalPreview } from './preview';

export const nepalMeta: FlagMeta = {
	country: 'Nepal',
	officialName: 'National Flag of Nepal',
	adopted: '1962-12-16',
	ratio: { w: 1, h: 1.2190103 },
	region: 'asia',
	difficulty: 3,
	provenance: 'law',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Constitution of Nepal, Schedule-1',
			url: 'https://nepallaws.com/Laws/constitution-of-nepal-2072/schedule-1-relating-to-clause-2-of-article-8-national-flag-of-nepal/',
			kind: 'secondary',
			note: 'Transcription of the legal text'
		},
		{
			title: 'Nepal Law Commission',
			url: 'https://lawcommission.gov.np/en/archives/821/',
			kind: 'primary',
			note: 'Link already used in the app; not opened during this check'
		}
	]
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
