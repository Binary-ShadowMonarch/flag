import type { FlagMeta, FlagSource } from './types';

/** The source to link from the flag header: primary, then government, then first. */
export const mainSource = (meta: FlagMeta): FlagSource | undefined =>
	meta.sources.find((source) => source.kind === 'primary') ??
	meta.sources.find((source) => source.kind === 'government') ??
	meta.sources[0];

/** All source titles and provenance notes, for gallery and palette search. */
export const sourceSearchText = (meta: FlagMeta): string =>
	meta.sources.map((source) => `${source.title} ${source.note ?? ''}`).join(' ');
