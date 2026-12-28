import {
	expandBox,
	partialPolyline,
	samplePath,
	type Box,
	type Vec2
} from '../geometry/primitives';
import { frame } from '../player/frame';
import type { DisplayItem } from '../player/types-public';
import type { Flag, PathCommand, Shape } from '../flags/types';
import {
	fillColor,
	labelColor,
	pointColor,
	resolveColors,
	strokeColor,
	strokeWidth,
	type ThemeOverrides
} from '../render/colors';
import { dimensionLayout, strokePolyline, type StrokeShape } from '../render/geometry';

export type SvgOptions = {
	/** Output width in CSS pixels. Height follows the view box aspect unless set. */
	width?: number;
	height?: number;
	/** World-space view box. Defaults to the flag bounds with breathing room. */
	box?: Box;
	/** Background fill; transparent when omitted. */
	background?: string;
	showLabels?: boolean;
	showGuides?: boolean;
	showGhost?: boolean;
	theme?: ThemeOverrides;
};

const FILL_BASE_ORDER = 10;

const itemOrder = (item: DisplayItem): number => {
	if (item.shape.kind === 'fill') return FILL_BASE_ORDER + (item.shape.layer ?? 20);
	if (item.shape.kind === 'point') return 100;
	if (item.shape.kind === 'dimension') return 90;
	return 80;
};

const defaultBox = (flag: Flag): Box =>
	expandBox(
		flag.bounds,
		0.08 * Math.max(flag.bounds.maxX - flag.bounds.minX, flag.bounds.maxY - flag.bounds.minY)
	);

const escapeXml = (text: string): string =>
	text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');

const labelOffset = (dir: Extract<Shape, { kind: 'point' }>['labelDir']) => {
	const x = dir.includes('e') ? 1 : dir.includes('w') ? -1 : 0;
	const y = dir.includes('n') ? 1 : dir.includes('s') ? -1 : 0;
	if (x === 0 && y === 0) return { x: 0, y: 1 };
	const len = Math.hypot(x, y);
	return { x: x / len, y: y / len };
};

const contourData = (path: PathCommand[], coord: (p: Vec2) => string): string => {
	const points = samplePath(path).map(coord);
	if (points.length < 3) return '';
	return `M ${points[0]}${points
		.slice(1)
		.map((p) => ` L ${p}`)
		.join('')} Z`;
};

const pathData = (
	path: PathCommand[],
	holes: PathCommand[][] | undefined,
	coord: (p: Vec2) => string
): string =>
	[path, ...(holes ?? [])]
		.map((contour) => contourData(contour, coord))
		.filter(Boolean)
		.join(' ');

/**
 * Generate a standalone SVG from the same pure display list the canvas paints.
 * Fills are layered by their explicit layer order so the exported image matches
 * the on-screen result, and intermediate steps keep guides, labels and tints.
 */
export const renderFlagSvg = (
	flag: Flag,
	stepIndex = flag.steps.length - 1,
	progress = 1,
	options: SvgOptions = {}
): string => {
	const box = options.box ?? defaultBox(flag);
	const worldWidth = Math.max(1e-9, box.maxX - box.minX);
	const worldHeight = Math.max(1e-9, box.maxY - box.minY);
	const width = options.width ?? 900;
	const height = options.height ?? Math.round((width * worldHeight) / worldWidth);
	const scaleX = width / worldWidth;
	const scaleY = height / worldHeight;
	const ui = width / 900;
	const colors = resolveColors(flag, options.theme);

	const project = (p: Vec2): { x: number; y: number } => ({
		x: (p.x - box.minX) * scaleX,
		y: (box.maxY - p.y) * scaleY
	});
	const coord = (p: Vec2): string => {
		const q = project(p);
		return `${q.x.toFixed(2)} ${q.y.toFixed(2)}`;
	};

	let list = frame(flag, stepIndex, progress);
	if (options.showGuides === false) {
		list = list.filter(
			(item) => item.role !== 'guide' && item.role !== 'outline' && item.shape.kind !== 'dimension'
		);
	}
	const ordered = list
		.map((item, index) => ({ item, index, order: itemOrder(item) }))
		.sort((a, b) => a.order - b.order || a.index - b.index)
		.map(({ item }) => item);

	const parts: string[] = [];
	parts.push(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(flag.copy.title)}">`
	);
	if (options.background) {
		parts.push(
			`<rect width="${width}" height="${height}" fill="${escapeXml(options.background)}"/>`
		);
	}

	const showGhost = options.showGhost ?? options.showGuides !== false;
	const lastStepIndex = flag.steps.length - 1;
	const isComplete = stepIndex >= lastStepIndex && progress >= 1;
	if (showGhost && options.showGuides !== false && !isComplete) {
		const ghostFills = frame(flag, lastStepIndex, 1)
			.filter((item) => item.shape.kind === 'fill')
			.sort((a, b) => {
				const layerA = a.shape.kind === 'fill' ? (a.shape.layer ?? 20) : 20;
				const layerB = b.shape.kind === 'fill' ? (b.shape.layer ?? 20) : 20;
				return layerA - layerB;
			});
		for (const item of ghostFills) {
			if (item.shape.kind !== 'fill') continue;
			const d = pathData(item.shape.path, item.shape.holes, coord);
			if (!d) continue;
			const rule = item.shape.holes?.length ? ' fill-rule="evenodd"' : '';
			parts.push(`<path d="${d}" fill="${colors.ink}" fill-opacity="0.06"${rule}/>`);
		}
	}

	for (const item of ordered) {
		const shape = item.shape;

		if (shape.kind === 'fill') {
			const d = pathData(shape.path, shape.holes, coord);
			if (!d) continue;
			const alpha =
				item.progress < 1 ? ` fill-opacity="${(item.opacity * item.progress).toFixed(3)}"` : '';
			const rule = shape.holes?.length ? ' fill-rule="evenodd"' : '';
			parts.push(
				`<path d="${d}" fill="${fillColor(shape.color, colors, item.tinted)}"${alpha}${rule}/>`
			);
			continue;
		}

		if (shape.kind === 'point') {
			const center = project(shape.at);
			const radius = 4.6 * ui * item.progress;
			if (radius <= 0.01) continue;
			parts.push(
				`<circle cx="${center.x.toFixed(2)}" cy="${center.y.toFixed(2)}" r="${radius.toFixed(2)}" fill="${pointColor(item, colors)}" opacity="${item.opacity.toFixed(3)}"/>`
			);
			if (options.showLabels !== false && item.labelOpacity > 0.01) {
				const dir = labelOffset(shape.labelDir);
				const lx = center.x + dir.x * 14 * ui;
				const ly = center.y - dir.y * 14 * ui;
				const anchor = dir.x > 0.2 ? 'start' : dir.x < -0.2 ? 'end' : 'middle';
				const baseline = dir.y > 0.2 ? 'auto' : dir.y < -0.2 ? 'hanging' : 'central';
				parts.push(
					`<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" font-family="Noto Sans, sans-serif" font-size="${(13 * ui).toFixed(2)}" font-weight="500" fill="${labelColor(item, colors)}" fill-opacity="${(item.labelOpacity * item.opacity).toFixed(3)}" stroke="${colors.paper}" stroke-width="${(3 * ui).toFixed(2)}" stroke-opacity="${(item.labelOpacity * item.opacity).toFixed(3)}" paint-order="stroke" text-anchor="${anchor}" dominant-baseline="${baseline}">${escapeXml(shape.label)}</text>`
				);
			}
			continue;
		}

		if (shape.kind === 'dimension') {
			const layout = dimensionLayout(shape);
			const points = partialPolyline(layout.points, item.progress).map(coord);
			if (points.length >= 2) {
				parts.push(
					`<path d="M ${points[0]}${points
						.slice(1)
						.map((p) => ` L ${p}`)
						.join(
							''
						)}" fill="none" stroke="${strokeColor(item, colors)}" stroke-width="${(strokeWidth(item) * ui).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${item.opacity.toFixed(3)}"/>`
				);
			}
			if (options.showLabels !== false && item.labelOpacity > 0.01) {
				const at = project(layout.labelAt);
				parts.push(
					`<text x="${at.x.toFixed(2)}" y="${at.y.toFixed(2)}" font-family="Noto Sans, sans-serif" font-size="${(12 * ui).toFixed(2)}" font-weight="600" fill="${labelColor(item, colors)}" fill-opacity="${(item.labelOpacity * item.opacity).toFixed(3)}" stroke="${colors.paper}" stroke-width="${(3 * ui).toFixed(2)}" stroke-opacity="${(item.labelOpacity * item.opacity).toFixed(3)}" paint-order="stroke" text-anchor="middle" dominant-baseline="auto">${escapeXml(shape.label)}</text>`
				);
			}
			continue;
		}

		const strokeShape: StrokeShape = shape;
		const points = strokePolyline(strokeShape, item.progress).map(coord);
		if (points.length < 2) continue;
		parts.push(
			`<path d="M ${points[0]}${points
				.slice(1)
				.map((p) => ` L ${p}`)
				.join(
					''
				)}" fill="none" stroke="${strokeColor(item, colors)}" stroke-width="${(strokeWidth(item) * ui).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${item.opacity.toFixed(3)}"/>`
		);
	}

	parts.push('</svg>');
	return parts.join('\n');
};
