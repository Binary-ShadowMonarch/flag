import { samplePath, type PathCommand } from '../geometry/primitives';
import type { FlagPreview, PaletteEntry } from '../flags/types';

export type PreviewPath = { d: string; fill: string; fillRule?: 'evenodd' };

const contourData = (path: PathCommand[]): string => {
	const points = samplePath(path);
	if (points.length === 0) return '';
	const body = points
		.map(
			(point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(4)} ${(-point.y).toFixed(4)}`
		)
		.join(' ');
	return `${body} Z`;
};

const pathData = (path: PathCommand[], holes?: PathCommand[][]): string =>
	[path, ...(holes ?? [])].map(contourData).filter(Boolean).join(' ');

/** SVG view box in flipped-y coordinates, tightly framed to the flag bounds. */
export const previewViewBox = (preview: FlagPreview): string => {
	const { minX, minY, maxX, maxY } = preview.bounds;
	const width = Math.max(1e-6, maxX - minX);
	const height = Math.max(1e-6, maxY - minY);
	return `${minX} ${-maxY} ${width} ${height}`;
};

/** Resolve a preview's fill paths to SVG path data in layer order. */
export const previewPaths = (
	preview: FlagPreview,
	palette: Record<string, PaletteEntry>
): PreviewPath[] =>
	preview.fills
		.map((fill, index) => ({ fill, index }))
		.sort((a, b) => (a.fill.layer ?? 20) - (b.fill.layer ?? 20) || a.index - b.index)
		.map(({ fill }) => ({
			d: pathData(fill.path, fill.holes),
			fill: palette[fill.color]?.hex ?? '#000000',
			...(fill.holes && fill.holes.length > 0 ? { fillRule: 'evenodd' as const } : {})
		}))
		.filter((item) => item.d.length > 0);

const escapeAttr = (value: string): string =>
	value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** Small standalone SVG of a preview, used for favicons and static thumbnails. */
export const previewSvg = (
	preview: FlagPreview,
	palette: Record<string, PaletteEntry>,
	size = 64
): string => {
	const viewBox = previewViewBox(preview);
	const body = previewPaths(preview, palette)
		.map(
			(path) =>
				`<path d="${escapeAttr(path.d)}" fill="${escapeAttr(path.fill)}"${path.fillRule ? ` fill-rule="${path.fillRule}"` : ''}/>`
		)
		.join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
};

export const previewFaviconHref = (
	preview: FlagPreview,
	palette: Record<string, PaletteEntry>,
	size = 64
): string =>
	`data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvg(preview, palette, size))}`;
