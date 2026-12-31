import type {
	LabelDir,
	PathCommand,
	Primitive,
	PrimitiveRole,
	Step,
	StepKind,
	Vec2
} from './types';
import { circlePath, polygonPath } from '../geometry/shapes';
import { vec } from '../geometry/primitives';

export type Timing = { start: number; end: number };

export const timing = (start: number, end: number): Timing => ({ start, end });

export type PrimitiveOptions = {
	role?: PrimitiveRole;
	timing?: Timing;
};

export type FillOptions = {
	layer?: number;
	timing?: Timing;
	/** Inner contours subtracted from the fill (even-odd fill). */
	holes?: PathCommand[][];
};

export const point = (
	id: string,
	at: Vec2,
	label: string,
	labelDir: LabelDir,
	options: { timing?: Timing; role?: PrimitiveRole } = {}
): Primitive => ({
	id,
	shape: { kind: 'point', at, label, labelDir },
	role: options.role ?? 'guide',
	...(options.timing ? { timing: options.timing } : {})
});

export const segment = (
	id: string,
	a: Vec2,
	b: Vec2,
	options: PrimitiveOptions = {}
): Primitive => ({
	id,
	shape: { kind: 'segment', a, b },
	role: options.role ?? 'guide',
	...(options.timing ? { timing: options.timing } : {})
});

export const arc = (
	id: string,
	c: Vec2,
	r: number,
	from: number,
	to: number,
	options: PrimitiveOptions = {}
): Primitive => ({
	id,
	shape: { kind: 'arc', c, r, from, to },
	role: options.role ?? 'guide',
	...(options.timing ? { timing: options.timing } : {})
});

export const circle = (
	id: string,
	c: Vec2,
	r: number,
	options: PrimitiveOptions = {}
): Primitive => ({
	id,
	shape: { kind: 'circle', c, r },
	role: options.role ?? 'guide',
	...(options.timing ? { timing: options.timing } : {})
});

export const fillPolygon = (
	id: string,
	points: Vec2[],
	color: string,
	options: FillOptions = {}
): Primitive => ({
	id,
	shape: {
		kind: 'fill',
		path: polygonPath(points),
		color,
		...(options.holes ? { holes: options.holes } : {}),
		...(options.layer !== undefined ? { layer: options.layer } : {})
	},
	role: 'final',
	...(options.timing ? { timing: options.timing } : {})
});

export const fillPath = (
	id: string,
	path: PathCommand[],
	color: string,
	options: FillOptions = {}
): Primitive => ({
	id,
	shape: {
		kind: 'fill',
		path,
		color,
		...(options.holes ? { holes: options.holes } : {}),
		...(options.layer !== undefined ? { layer: options.layer } : {})
	},
	role: 'final',
	...(options.timing ? { timing: options.timing } : {})
});

/** Hairline edge of the finished flag outline, built once the outline exists. */
export const outlineEdge = (
	id: string,
	path: PathCommand[],
	options: { timing?: Timing } = {}
): Primitive => ({
	id,
	shape: { kind: 'edge', path },
	role: 'final',
	...(options.timing ? { timing: options.timing } : {})
});

/** Annular fill: an outer circle with a circular hole (even-odd fill). */
export const fillRing = (
	id: string,
	center: Vec2,
	outerRadius: number,
	innerRadius: number,
	color: string,
	options: FillOptions = {}
): Primitive =>
	fillPath(id, circlePath(center, outerRadius), color, {
		...options,
		holes: [circlePath(center, innerRadius)]
	});

export const tick = (
	id: string,
	center: Vec2,
	direction: 'horizontal' | 'vertical',
	half = 0.018
): Primitive =>
	direction === 'horizontal'
		? segment(id, vec(center.x - half, center.y), vec(center.x + half, center.y))
		: segment(id, vec(center.x, center.y - half), vec(center.x, center.y + half));

export type StepInput = Omit<Step, 'kind' | 'officialText' | 'adds' | 'highlights'> & {
	kind?: StepKind;
	officialText?: string | string[];
	adds?: Primitive[];
	highlights?: string[];
};

/**
 * Build a flag's step script. Legal clauses are prefixed with the flag's
 * source note once, so flag definitions stay declarative and compact.
 */
export const defineSteps = (sourceNote: string, steps: StepInput[]): Step[] =>
	steps.map(({ officialText: rawOfficialText, ...step }) => {
		const lines =
			typeof rawOfficialText === 'string'
				? [rawOfficialText]
				: (rawOfficialText ?? []).filter(Boolean);
		const officialText = lines.length > 0 ? [sourceNote, ...lines].join('\n') : undefined;
		return {
			...step,
			kind: step.kind ?? 'official',
			adds: step.adds ?? [],
			highlights: step.highlights ?? [],
			...(officialText ? { officialText } : {})
		};
	});
