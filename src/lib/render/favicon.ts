import type { Flag, FlagPreview } from '../flags/types';
import { frame } from '../player/frame';
import { previewFaviconHref } from './preview';

/** Build a lightweight preview of the final fills straight from the display list. */
export const finalPreview = (flag: Flag): FlagPreview => {
	const items = frame(flag, flag.steps.length - 1, 1);
	const fills = items
		.filter((item) => item.shape.kind === 'fill')
		.map((item) => {
			if (item.shape.kind !== 'fill') throw new Error('unreachable');
			return {
				path: item.shape.path,
				...(item.shape.holes ? { holes: item.shape.holes } : {}),
				color: item.shape.color,
				layer: item.shape.layer ?? 20
			};
		})
		.sort((a, b) => a.layer - b.layer);
	return { bounds: flag.bounds, fills };
};

/** Generated favicon of the finished flag as a data URI. */
export const flagFaviconHref = (flag: Flag, size = 64): string =>
	previewFaviconHref(finalPreview(flag), flag.palette, size);
