import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { indiaCopy } from './copy';
import { INDIA_PALETTE } from './palette';
import { indiaGalleryPreview, indiaPreview } from './preview';

export const indiaMeta: FlagMeta = {
	country: 'India',
	officialName: 'Tiranga',
	adopted: '1947-07-22',
	ratio: { w: 3, h: 2 },
	region: 'asia',
	difficulty: 2,
	provenance: 'regulation',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Know India: the national flag',
			url: 'https://knowindia.gov.in/national-flag.php',
			kind: 'government'
		},
		{
			title: 'Flag Code of India: sizes table',
			url: 'https://www.homeaffairs.gov.in/flag-code-of-india',
			kind: 'secondary',
			note: 'Chakra to flag size pairs give a diameter of 0.925 of the band'
		},
		{
			title: 'Flags of the World',
			url: 'https://crwflags.com/fotw/flags/in.html',
			kind: 'secondary'
		}
	]
};

export const indiaBrand: FlagBrand = {
	primary: 'saffron',
	secondary: 'green'
};

export const indiaIndex: FlagIndexEntry = {
	id: 'india',
	meta: indiaMeta,
	palette: INDIA_PALETTE,
	brand: indiaBrand,
	phases: indiaCopy.phases,
	title: indiaCopy.title,
	subtitle: indiaCopy.subtitle,
	stepCount: 6,
	preview: indiaPreview,
	galleryPreview: indiaGalleryPreview
};

export const flagIndex = indiaIndex;
