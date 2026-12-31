import { readFileSync } from 'node:fs';
import type { Flag } from '../flags/types';
import { renderFlagSvg } from './svg';

type Point = [number, number];
type Contour = Point[];

type PaintedShape = {
	color: string;
	contains: (x: number, y: number) => boolean;
};

const attr = (tag: string, name: string): string | undefined =>
	new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

const parsePoints = (value: string): Point[] =>
	value
		.trim()
		.split(/\s+/)
		.map((pair) => pair.split(',').map(Number) as Point);

const pointInPolygon = (x: number, y: number, points: Point[]): boolean => {
	let inside = false;
	for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
		const [xi, yi] = points[i];
		const [xj, yj] = points[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
			inside = !inside;
		}
	}
	return inside;
};

const parseReference = (svg: string): PaintedShape[] => {
	const shapes: PaintedShape[] = [];
	for (const match of svg.matchAll(/<(polygon|circle|rect)\b([^>]*)\/?>/g)) {
		const [, name, rawTag] = match;
		const tag = `<${name} ${rawTag}>`;
		const fill = attr(tag, 'fill')?.toLowerCase();
		const stroke = attr(tag, 'stroke')?.toLowerCase();
		if ((!fill || fill === 'none') && stroke) {
			const cx = Number(attr(tag, 'cx'));
			const cy = Number(attr(tag, 'cy'));
			const radius = Number(attr(tag, 'r'));
			const halfWidth = Number(attr(tag, 'stroke-width')) / 2;
			shapes.push({
				color: stroke,
				contains: (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - radius) <= halfWidth + 1e-9
			});
			continue;
		}
		if (!fill || fill === 'none') continue;
		if (name === 'polygon') {
			const points = parsePoints(attr(tag, 'points') ?? '');
			shapes.push({ color: fill, contains: (x, y) => pointInPolygon(x, y, points) });
		} else if (name === 'circle') {
			const cx = Number(attr(tag, 'cx'));
			const cy = Number(attr(tag, 'cy'));
			const radius = Number(attr(tag, 'r'));
			shapes.push({ color: fill, contains: (x, y) => Math.hypot(x - cx, y - cy) <= radius });
		} else {
			const x = Number(attr(tag, 'x') ?? 0);
			const y = Number(attr(tag, 'y') ?? 0);
			const width = Number(attr(tag, 'width'));
			const height = Number(attr(tag, 'height'));
			shapes.push({
				color: fill,
				contains: (px, py) => px >= x && px <= x + width && py >= y && py <= y + height
			});
		}
	}
	return shapes;
};

const parseOur = (svg: string): PaintedShape[] => {
	const shapes: PaintedShape[] = [];
	for (const match of svg.matchAll(/<path\b([^>]*?)\/?>/g)) {
		const tag = `<path ${match[1]}>`;
		const fill = attr(tag, 'fill')?.toLowerCase();
		if (!fill || fill === 'none') continue;
		const d = attr(tag, 'd') ?? '';
		const evenOdd = attr(tag, 'fill-rule') === 'evenodd';
		const contours: Contour[] = d
			.split(/(?=M\s)/)
			.map((part) => [...part.matchAll(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)])
			.map((pairs) => pairs.map((pair) => [Number(pair[1]), Number(pair[2])] as Point))
			.filter((contour) => contour.length >= 3);
		if (contours.length === 0) continue;
		shapes.push({
			color: fill,
			contains: (x, y) => {
				let count = 0;
				for (const contour of contours) {
					if (pointInPolygon(x, y, contour)) count++;
				}
				return evenOdd ? count % 2 === 1 : count > 0;
			}
		});
	}
	return shapes;
};

const classify = (x: number, y: number, shapes: PaintedShape[]): string => {
	let color = 'transparent';
	for (const shape of shapes) {
		if (shape.contains(x, y)) color = shape.color;
	}
	return color;
};

export type ReferenceComparison = {
	width: number;
	height: number;
	samples: number;
	mismatches: number;
	shapeSamples: number;
	shapeMismatches: number;
};

const compare = (flag: Flag, id: string): ReferenceComparison => {
	const referenceSvg = readFileSync(
		new URL(`../../../static/reference-${id}.svg`, import.meta.url),
		'utf8'
	);
	const width = Number(attr(referenceSvg.split('>')[0], 'width') ?? 600);
	const height = Number(attr(referenceSvg.split('>')[0], 'height'));
	const ourSvg = renderFlagSvg(flag, flag.steps.length - 1, 1, {
		box: flag.bounds,
		width,
		height
	});

	const withoutEdge = ourSvg.replace(/<path\b[^>]*data-edge="true"[^>]*\/>/g, '');
	if (
		/<text\b/.test(withoutEdge) ||
		/\bstroke="/.test(withoutEdge) ||
		/fill="none"/.test(withoutEdge)
	) {
		throw new Error(`${id}: final SVG still contains guides, labels or strokes`);
	}

	const reference = parseReference(referenceSvg);
	const ours = parseOur(ourSvg);
	if (reference.length === 0) throw new Error(`${id}: reference SVG has no shapes`);
	if (ours.length === 0) throw new Error(`${id}: rendered SVG has no fills`);

	let mismatches = 0;
	let samples = 0;
	const step = 2;
	for (let y = step / 2; y < height; y += step) {
		for (let x = step / 2; x < width; x += step) {
			if (classify(x, y, reference) !== classify(x, y, ours)) mismatches++;
			samples++;
		}
	}

	// Probe each reference shape directly so a missing tiny spoke or star is
	// still detected even when it covers a small fraction of the canvas.
	let seed = 0x9e3779b9;
	const next = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 0x100000000;
	};
	let shapeSamples = 0;
	let shapeMismatches = 0;
	for (const shape of reference) {
		let found = 0;
		let attempts = 0;
		while (found < 60 && attempts < 6000) {
			attempts++;
			const x = next() * width;
			const y = next() * height;
			if (!shape.contains(x, y)) continue;
			found++;
			shapeSamples++;
			if (classify(x, y, reference) !== classify(x, y, ours)) shapeMismatches++;
		}
	}

	return { width, height, samples, mismatches, shapeSamples, shapeMismatches };
};

export const compareFlagToReference = (flag: Flag, id: string): ReferenceComparison =>
	compare(flag, id);
