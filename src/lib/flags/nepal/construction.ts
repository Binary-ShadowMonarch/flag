import {
	angleOf,
	boundsOfPoints,
	circleCircleIntersections,
	distance,
	lineCircleIntersections,
	lineLineIntersection,
	midpoint,
	offsetPolygon,
	pointLineDistance,
	polar,
	sub,
	vec,
	type Box,
	type Vec2
} from '../../geometry/primitives';
import type { PathCommand } from '../types';

export type ArcDef = { c: Vec2; r: number; from: number; to: number };

export type NepalConstruction = {
	points: Record<
		| 'A'
		| 'B'
		| 'C'
		| 'D'
		| 'E'
		| 'F'
		| 'G'
		| 'H'
		| 'I'
		| 'J'
		| 'K'
		| 'L'
		| 'M'
		| 'N'
		| 'O'
		| 'P'
		| 'Q'
		| 'R'
		| 'S'
		| 'T'
		| 'U'
		| 'V'
		| 'W',
		Vec2
	>;
	lengths: {
		LN: number;
		MN: number;
		MQ: number;
		TS: number;
		TM: number;
		TN: number;
	};
	arcs: {
		arc13: ArcDef;
		arc14: ArcDef;
		arc15: ArcDef;
		arc16: ArcDef;
		arc17: ArcDef;
	};
	body: Vec2[];
	border: Vec2[];
	crescent: PathCommand[];
	moonDisc: { c: Vec2; r: number };
	moonTriangles: Vec2[][];
	sunStar: Vec2[];
	sunTriangles: Vec2[][];
	innerCircle: { c: Vec2; r: number };
	outerCircle: { c: Vec2; r: number };
	footFromMToBD: Vec2;
	bounds: Box;
};

/** Number of rays on the moon. The 22.5° phase is one named constant. */
export const MOON_RAY_COUNT = 8;
export const MOON_RAY_PHASE = 0;

/** Number of sun rays (24-vertex star). */
export const SUN_RAY_COUNT = 12;
export const SUN_STAR_PHASE = 0;

const TAU = Math.PI * 2;

const circleCirclePoint = (
	c1: Vec2,
	r1: number,
	c2: Vec2,
	r2: number,
	side: 'left' | 'right'
): Vec2 => {
	const hits = circleCircleIntersections(c1, r1, c2, r2);
	if (hits.length === 0) throw new Error('Circles do not intersect');
	if (hits.length === 1) return hits[0];
	return side === 'left' ? hits[0] : hits[hits.length - 1];
};

const lineCirclePoint = (
	a: Vec2,
	b: Vec2,
	center: Vec2,
	radius: number,
	side: 'left' | 'right'
): Vec2 => {
	const hits = lineCircleIntersections(a, b, center, radius);
	if (hits.length === 0) throw new Error('Line does not meet circle');
	if (hits.length === 1) return hits[0];
	return side === 'left' ? hits[0] : hits[hits.length - 1];
};

export const buildNepalConstruction = (): NepalConstruction => {
	// 4.1 Points, computed from their definitions with AB = 1. Math coordinates, y up.
	const A = vec(0, 0);
	const B = vec(1, 0);
	const C = vec(0, 4 / 3);
	const D = vec(0, 1);

	// E lies on BD with BE = AB.
	const E = vec(1 - Math.SQRT1_2, Math.SQRT1_2);
	// F is on AC, level with E; G is level with E with FG = AB.
	const F = vec(0, E.y);
	const G = vec(1, E.y);
	// H is on AB with AH = AB / 4.
	const H = vec(1 / 4, 0);
	// I is on the vertical through H, at CG.
	const I = lineLineIntersection(H, vec(H.x, 1), C, G);
	if (!I) throw new Error('HI meets CG');
	// J is the midpoint of CF; K is level with J on CG.
	const J = midpoint(C, F);
	const K = lineLineIntersection(J, vec(1, J.y), C, G);
	if (!K) throw new Error('JK meets CG');
	// L = JK ∩ HI.
	const L = lineLineIntersection(J, K, H, I);
	if (!L) throw new Error('JK meets HI');
	// M = JG ∩ HI.
	const M = lineLineIntersection(J, G, H, I);
	if (!M) throw new Error('JG meets HI');
	// N is below M on HI by the distance from M to BD.
	const distanceMToBD = pointLineDistance(M, B, D);
	const N = vec(H.x, M.y - distanceMToBD);
	// O is on AC, level with M.
	const O = vec(A.x, M.y);
	// P and Q: circle(L, LN) ∩ line OM, left and right.
	const LN = distance(L, N);
	const P = lineCirclePoint(O, M, L, LN, 'left');
	const Q = lineCirclePoint(O, M, L, LN, 'right');
	// R and S: circle(N, NM) ∩ circle(L, LN), left and right.
	const MN = distance(N, M);
	const NM = MN;
	const MQ = distance(M, Q);
	const R = circleCirclePoint(N, NM, L, LN, 'left');
	const S = circleCirclePoint(N, NM, L, LN, 'right');
	// T = RS ∩ HI.
	const T = lineLineIntersection(R, S, H, I);
	if (!T) throw new Error('RS meets HI');
	// U is the midpoint of AF; V is level with U on BE; W = HI ∩ UV.
	const U = midpoint(A, F);
	const V = lineLineIntersection(U, vec(1, U.y), B, E);
	if (!V) throw new Error('UV meets BE');
	const W = lineLineIntersection(H, I, U, V);
	if (!W) throw new Error('HI meets UV');

	const TS = distance(T, S);
	const TM = distance(T, M);
	const TN = distance(T, N);

	// 4.2 Arcs.
	const anglePOnL = angleOf(P, L);
	const angleQOnL = angleOf(Q, L);
	const arc13: ArcDef = { c: L, r: LN, from: Math.PI, to: TAU };
	const arc14: ArcDef = { c: M, r: MQ, from: Math.PI, to: TAU };
	const arc15: ArcDef = {
		c: N,
		r: NM,
		from: angleOf(S, N),
		to: angleOf(R, N)
	};
	const arc16: ArcDef = { c: T, r: TS, from: 0, to: Math.PI };

	// Arc 17 spans the upper major arc between the two intersections of
	// circle(T, TM) and circle(L, LN), passing over the top.
	const arc17Hits = circleCircleIntersections(T, TM, L, LN);
	if (arc17Hits.length !== 2) throw new Error('Circle T and circle L must cross twice');
	const arc17Left = arc17Hits[0];
	const arc17Right = arc17Hits[arc17Hits.length - 1];
	const arc17From = angleOf(arc17Right, T);
	let arc17To = angleOf(arc17Left, T);
	while (arc17To <= arc17From) arc17To += TAU;
	const arc17: ArcDef = { c: T, r: TM, from: arc17From, to: arc17To };

	// 4.3 Final shapes.
	const body = [A, B, E, G, C];
	const border = offsetPolygon(body, TN);

	const crescent: PathCommand[] = [
		{ op: 'M', p: P },
		{ op: 'A', c: M, r: MQ, from: Math.PI, to: TAU },
		{ op: 'A', c: L, r: LN, from: angleQOnL, to: anglePOnL },
		{ op: 'Z' }
	];

	const moonDisc = { c: T, r: TM };
	const moonTriangles: Vec2[][] = [];
	for (let i = 0; i < MOON_RAY_COUNT; i++) {
		const baseAngle = MOON_RAY_PHASE + (Math.PI * i) / MOON_RAY_COUNT;
		const nextBaseAngle = MOON_RAY_PHASE + (Math.PI * (i + 1)) / MOON_RAY_COUNT;
		const apexAngle = MOON_RAY_PHASE + (Math.PI * (i + 0.5)) / MOON_RAY_COUNT;
		moonTriangles.push([
			polar(T, TM, baseAngle),
			polar(T, TS, apexAngle),
			polar(T, TM, nextBaseAngle)
		]);
	}

	const sunStar: Vec2[] = [];
	const sunTriangles: Vec2[][] = [];
	const deg = Math.PI / 180;
	const innerAngles: number[] = [];
	for (let i = 0; i < SUN_RAY_COUNT; i++) {
		innerAngles.push(SUN_STAR_PHASE + (105 + 30 * i) * deg);
	}
	for (let i = 0; i < SUN_RAY_COUNT; i++) {
		const apexAngle = SUN_STAR_PHASE + (90 + 30 * i) * deg;
		sunStar.push(polar(W, LN, apexAngle));
		sunStar.push(polar(W, MN, innerAngles[i]));
		const prevInner = polar(W, MN, innerAngles[(i - 1 + SUN_RAY_COUNT) % SUN_RAY_COUNT]);
		const nextInner = polar(W, MN, innerAngles[i]);
		const apex = polar(W, LN, apexAngle);
		sunTriangles.push([prevInner, apex, nextInner]);
	}

	// Foot of the perpendicular from M to BD (used by clause 11's animation).
	const bdDir = sub(D, B);
	const tFoot =
		((M.x - B.x) * bdDir.x + (M.y - B.y) * bdDir.y) / (bdDir.x * bdDir.x + bdDir.y * bdDir.y);
	const footFromMToBD = vec(B.x + bdDir.x * tFoot, B.y + bdDir.y * tFoot);

	const bounds = boundsOfPoints(border);

	return {
		points: { A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W },
		lengths: { LN, MN, MQ, TS, TM, TN },
		arcs: { arc13, arc14, arc15, arc16, arc17 },
		body,
		border,
		crescent,
		moonDisc,
		moonTriangles,
		sunStar,
		sunTriangles,
		innerCircle: { c: W, r: MN },
		outerCircle: { c: W, r: LN },
		footFromMToBD,
		bounds
	};
};

export const nepalConstruction = buildNepalConstruction();
