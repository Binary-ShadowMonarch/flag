import { describe, expect, it } from 'vitest';
import { japanFlag } from '../flags/japan';
import { listMeta } from '../flags/registry';
import { finalPreview, flagFaviconHref } from './favicon';
import { previewFaviconHref, previewSvg } from './preview';

describe('preview and favicon helpers', () => {
	it('builds a compact SVG containing every palette fill', () => {
		const entry = listMeta().find((item) => item.id === 'japan')!;
		const svg = previewSvg(entry.preview, entry.palette, 64);
		expect(svg).toContain('width="64" height="64"');
		expect(svg).toContain('#FFFFFF');
		expect(svg).toContain('#BC002D');
		expect(previewFaviconHref(entry.preview, entry.palette)).toMatch(
			/^data:image\/svg\+xml;charset=utf-8,%3Csvg/
		);
	});

	it('derives the same final preview and favicon from a loaded flag', () => {
		const entry = listMeta().find((item) => item.id === 'japan')!;
		const preview = finalPreview(japanFlag);
		expect(preview.bounds).toEqual(entry.preview.bounds);
		expect(preview.fills.map((fill) => fill.color)).toEqual(
			entry.preview.fills.map((fill) => fill.color)
		);
		const href = flagFaviconHref(japanFlag);
		const decoded = decodeURIComponent(href.split(',')[1]);
		expect(decoded).toContain('<svg');
		expect(decoded).toContain('#BC002D');
	});
});
