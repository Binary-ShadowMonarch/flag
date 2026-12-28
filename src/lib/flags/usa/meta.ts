import type { FlagBrand, FlagIndexEntry, FlagMeta } from '../types';
import { usaCopy } from './copy';
import { USA_PALETTE } from './palette';
import { usaPreview } from './preview';

export const usaMeta: FlagMeta = {
	country: 'United States',
	officialName: 'Flag of the United States',
	adopted: '1960-07-04',
	ratio: { w: 19, h: 10 },
	region: 'americas',
	difficulty: 3,
	provenance: 'regulation',
	checked: '2026-12-28',
	sources: [
		{
			title: 'Executive Order 10834',
			url: 'https://www.archives.gov/federal-register/executive-orders/1959-dwight-d-eisenhower/10834',
			kind: 'primary',
			note: 'The proportions table is an attachment; values taken from the transcription below'
		},
		{
			title: 'Executive Order 10834 with attachment',
			url: 'https://en.wikisource.org/wiki/Executive_Order_10834',
			kind: 'secondary'
		}
	]
};

export const usaBrand: FlagBrand = {
	primary: 'blue',
	secondary: 'red'
};

export const usaIndex: FlagIndexEntry = {
	id: 'usa',
	meta: usaMeta,
	palette: USA_PALETTE,
	brand: usaBrand,
	phases: usaCopy.phases,
	title: usaCopy.title,
	subtitle: usaCopy.subtitle,
	stepCount: 4,
	preview: usaPreview
};

export const flagIndex = usaIndex;
