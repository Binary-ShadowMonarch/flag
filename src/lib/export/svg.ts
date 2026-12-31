import { expandBox, samplePath, type Box, type Vec2 } from '../geometry/primitives';
import { frame } from '../player/frame';
import type { DisplayItem } from '../player/types-public';
import type { Flag, PathCommand, Shape } from '../flags/types';
import {
	fillColor,
	hasSolidField,
	labelColor,
	pointColor,
	resolveColors,
	showsCasing,
	strokeCasingWidth,
	strokeColor,
	strokeWidth,
	type ThemeOverrides
} from '../render/colors';
import { strokePolyline } from '../render/geometry';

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
	theme?: ThemeOverrides;
	/** Minimum stroke width in output SVG units; casing stays wider by 3 units. */
	minStrokeWidth?: number;
	/** Draw strokes, points and labels at full strength instead of dimming earlier steps. */
	noDimming?: boolean;
};

const FILL_BASE_ORDER = 10;

const itemOrder = (item: DisplayItem): number => {
	if (item.shape.kind === 'fill') return FILL_BASE_ORDER + (item.shape.layer ?? 20);
	if (item.shape.kind === 'point') return 100;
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
		list = list.filter((item) => item.role !== 'guide' && item.role !== 'outline');
	}
	const solidField = hasSolidField(list);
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

	const fills = ordered.filter((item) => item.shape.kind === 'fill');
	const strokes = ordered.filter(
		(item) =>
			item.shape.kind === 'segment' ||
			item.shape.kind === 'arc' ||
			item.shape.kind === 'circle' ||
			item.shape.kind === 'edge'
	);
	const points = ordered.filter((item) => item.shape.kind === 'point');

	for (const item of fills) {
		const shape = item.shape;
		if (shape.kind !== 'fill') continue;
		const d = pathData(shape.path, shape.holes, coord);
		if (!d) continue;
		const alpha =
			item.progress < 1 ? ` fill-opacity="${(item.opacity * item.progress).toFixed(3)}"` : '';
		const rule = shape.holes?.length ? ' fill-rule="evenodd"' : '';
		parts.push(
			`<path d="${d}" fill="${fillColor(shape.color, colors, item.tinted)}"${alpha}${rule}/>`
		);
	}

	for (const item of strokes) {
		const shape = item.shape;
		if (
			shape.kind !== 'segment' &&
			shape.kind !== 'arc' &&
			shape.kind !== 'circle' &&
			shape.kind !== 'edge'
		) {
			continue;
		}
		const pointsOnPath = strokePolyline(shape, item.progress).map(coord);
		if (pointsOnPath.length < 2) continue;
		const d = `M ${pointsOnPath[0]}${pointsOnPath
			.slice(1)
			.map((p) => ` L ${p}`)
			.join('')}`;
		const edgeAttr = shape.kind === 'edge' ? ' data-edge="true"' : '';
		const stroke = Math.max(strokeWidth(item) * ui, options.minStrokeWidth ?? 0);
		const casing = stroke + (strokeCasingWidth(item) - strokeWidth(item)) * ui;
		const opacity = (options.noDimming ? 1 : item.opacity).toFixed(3);
		if (showsCasing(item, solidField)) {
			parts.push(
				`<path d="${d}" fill="none" data-casing="true" stroke="${colors.paper}" stroke-width="${casing.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${edgeAttr}/>`
			);
		}
		parts.push(
			`<path d="${d}" fill="none" stroke="${strokeColor(item, colors)}" stroke-width="${stroke.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${edgeAttr}/>`
		);
	}

	for (const item of points) {
		const shape = item.shape;
		if (shape.kind !== 'point') continue;
		const center = project(shape.at);
		const radius = 4.6 * ui * item.progress;
		const opacity = options.noDimming ? 1 : item.opacity;
		const labelOpacity = options.noDimming ? 1 : item.labelOpacity * item.opacity;
		if (radius > 0.01) {
			parts.push(
				`<circle cx="${center.x.toFixed(2)}" cy="${center.y.toFixed(2)}" r="${radius.toFixed(2)}" fill="${pointColor(item, colors)}" opacity="${opacity.toFixed(3)}"/>`
			);
		}
		if (options.showLabels !== false && (options.noDimming || item.labelOpacity > 0.01)) {
			const dir = labelOffset(shape.labelDir);
			const lx = center.x + dir.x * 14 * ui;
			const ly = center.y - dir.y * 14 * ui;
			const anchor = dir.x > 0.2 ? 'start' : dir.x < -0.2 ? 'end' : 'middle';
			const baseline = dir.y > 0.2 ? 'auto' : dir.y < -0.2 ? 'hanging' : 'central';
			parts.push(
				`<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" font-family="Noto Sans, sans-serif" font-size="${(13 * ui).toFixed(2)}" font-weight="500" fill="${labelColor(item, colors)}" fill-opacity="${labelOpacity.toFixed(3)}" stroke="${colors.paper}" stroke-width="${(3 * ui).toFixed(2)}" stroke-opacity="${labelOpacity.toFixed(3)}" paint-order="stroke" text-anchor="${anchor}" dominant-baseline="${baseline}">${escapeXml(shape.label)}</text>`
			);
		}
	}

	parts.push('</svg>');
	return parts.join('\n');
};
