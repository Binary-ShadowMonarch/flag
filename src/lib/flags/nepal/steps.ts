import {
	angleOf,
	boundsOfPoints,
	expandBox,
	midpoint,
	polar,
	sampleArc,
	vec,
	type Box,
	type Vec2
} from '../../geometry/primitives';
import type { LabelDir, PathCommand, Primitive, PrimitiveRole, Step } from '../types';
import { nepalConstruction as nc } from './construction';

const P = nc.points;

const timing = (start: number, end: number) => ({ start, end });

const seg = (
	id: string,
	a: Vec2,
	b: Vec2,
	role: PrimitiveRole = 'guide',
	time?: { start: number; end: number }
): Primitive => ({
	id,
	shape: { kind: 'segment', a, b },
	role,
	...(time ? { timing: time } : {})
});

const arc = (
	id: string,
	c: Vec2,
	r: number,
	from: number,
	to: number,
	role: PrimitiveRole = 'guide',
	time?: { start: number; end: number }
): Primitive => ({
	id,
	shape: { kind: 'arc', c, r, from, to },
	role,
	...(time ? { timing: time } : {})
});

const circle = (
	id: string,
	c: Vec2,
	r: number,
	role: PrimitiveRole = 'guide',
	time?: { start: number; end: number }
): Primitive => ({
	id,
	shape: { kind: 'circle', c, r },
	role,
	...(time ? { timing: time } : {})
});

const point = (
	name: keyof typeof P,
	labelDir: LabelDir,
	time?: { start: number; end: number }
): Primitive => ({
	id: `pt-${name}`,
	shape: { kind: 'point', at: P[name], label: name, labelDir },
	role: 'guide',
	...(time ? { timing: time } : {})
});

const polygonPath = (points: Vec2[]): PathCommand[] => {
	if (points.length === 0) return [];
	return [
		{ op: 'M', p: points[0] },
		...points.slice(1).map((p): PathCommand => ({ op: 'L', p })),
		{ op: 'Z' }
	];
};

const fillPolygon = (
	id: string,
	points: Vec2[],
	color: 'crimson' | 'blue' | 'white',
	time?: { start: number; end: number }
): Primitive => ({
	id,
	shape: { kind: 'fill', path: polygonPath(points), color },
	role: 'final',
	...(time ? { timing: time } : {})
});

const fillPath = (
	id: string,
	path: PathCommand[],
	color: 'crimson' | 'blue' | 'white',
	time?: { start: number; end: number }
): Primitive => ({
	id,
	shape: { kind: 'fill', path, color },
	role: 'final',
	...(time ? { timing: time } : {})
});

const circlePath = (center: Vec2, radius: number): PathCommand[] => [
	{ op: 'M', p: polar(center, radius, 0) },
	{ op: 'A', c: center, r: radius, from: 0, to: Math.PI },
	{ op: 'A', c: center, r: radius, from: Math.PI, to: Math.PI * 2 },
	{ op: 'Z' }
];

const tick = (
	id: string,
	center: Vec2,
	direction: 'horizontal' | 'vertical',
	half = 0.018
): Primitive =>
	direction === 'horizontal'
		? seg(id, vec(center.x - half, center.y), vec(center.x + half, center.y))
		: seg(id, vec(center.x, center.y - half), vec(center.x, center.y + half));

const moonFocus = (): Box => {
	const pts: Vec2[] = [
		...sampleArc(nc.arcs.arc14.c, nc.arcs.arc14.r, nc.arcs.arc14.from, nc.arcs.arc14.to, 48),
		...sampleArc(nc.arcs.arc13.c, nc.arcs.arc13.r, 3.5, 5.95, 36),
		...nc.moonTriangles.flat()
	];
	return expandBox(boundsOfPoints(pts), 0.035);
};

const sunFocus = (): Box =>
	expandBox(
		boundsOfPoints([
			polar(P.W, nc.lengths.LN, 0),
			polar(P.W, nc.lengths.LN, Math.PI / 2),
			polar(P.W, nc.lengths.LN, Math.PI),
			polar(P.W, nc.lengths.LN, (3 * Math.PI) / 2)
		]),
		0.035
	);

const sourceNote =
	'Constitution of Nepal, Schedule-1 (Relating to Article 5), Nepal Law Commission';

export const nepalSteps: Step[] = [
	{
		id: 'step-1',
		clause: 1,
		phase: 'shape',
		title: 'Start with AB',
		explanation:
			'Set out a horizontal baseline AB. Every later measurement is a fraction or multiple of this single length, which we call one unit.',
		officialText: `${sourceNote}\n1. Draw a straight line AB of any length from the lower left corner of the flag.`,
		adds: [point('A', 'sw'), seg('seg-AB', P.A, P.B), point('B', 'se')],
		highlights: [],
		durationMs: 1300
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'shape',
		title: 'Raise AC and mark D',
		explanation:
			'At A erect a perpendicular AC equal to 4/3 AB. Mark D on AC so that AD equals AB, then join B to D.',
		officialText: `${sourceNote}\n2. Draw a line AC perpendicular to AB at A such that AC = 4/3 AB. Mark D on AC such that AD = AB, and join BD.`,
		adds: [
			seg('seg-AC', P.A, P.C),
			point('C', 'nw'),
			point('D', 'nw'),
			seg('seg-BD', P.B, P.D),
			seg('mark-right-A-1', vec(0, 0.055), vec(0.055, 0.055)),
			seg('mark-right-A-2', vec(0.055, 0.055), vec(0.055, 0)),
			tick('tick-AB', midpoint(P.A, P.B), 'vertical'),
			tick('tick-AD', midpoint(P.A, P.D), 'horizontal')
		],
		highlights: ['seg-AB'],
		durationMs: 1700
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'shape',
		title: 'Locate E with a compass',
		explanation:
			'Swing an arc of radius AB from B across BD. The crossing point E makes triangle ABE isosceles, with BE equal to AB.',
		officialText: `${sourceNote}\n3. On BD mark point E such that BE = AB, using a compass arc of radius AB drawn from B.`,
		adds: [
			arc('arc-compass-B', P.B, 1, (3 * Math.PI) / 4, Math.PI, 'guide', timing(0, 0.6)),
			point('E', 'se', timing(0.55, 1))
		],
		highlights: ['seg-BD', 'seg-AB'],
		durationMs: 1600
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'shape',
		title: 'Set the level of E',
		explanation:
			'Draw a horizontal through E: it meets AC at F. From F measure one unit to the right to find G, so FG equals AB.',
		officialText: `${sourceNote}\n4. Mark F on AC level with E. From F draw FG parallel to AB such that FG = AB, and mark G.`,
		adds: [point('F', 'w'), seg('seg-FG', P.F, P.G), point('G', 'e')],
		highlights: ['pt-E'],
		durationMs: 1500
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'shape',
		title: 'Complete the outline',
		explanation:
			'Join C to G. With AB, BD, FG and CG in place, the outer pentagonal outline of the flag is complete.',
		officialText: `${sourceNote}\n5. Join C and G. The outline of the double-pennant is now complete.`,
		adds: [seg('seg-CG', P.C, P.G)],
		highlights: ['pt-C', 'pt-G'],
		durationMs: 1400
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'moon',
		title: 'Quarter point H and line HI',
		explanation:
			'Mark H on AB at one quarter of AB. Draw a vertical through H up to CG at I. This vertical axis organises the moon.',
		officialText: `${sourceNote}\n6. Mark H on AB such that AH = 1/4 AB. Draw a line through H perpendicular to AB meeting CG at I.`,
		adds: [point('H', 's'), seg('seg-HI', P.H, P.I), point('I', 'e')],
		highlights: ['seg-AB', 'seg-CG'],
		durationMs: 1600
	},
	{
		id: 'step-7',
		clause: 7,
		phase: 'moon',
		title: 'Midpoint J and level K',
		explanation:
			'J is the midpoint of CF on AC, marked by the two equal tick marks. Draw a horizontal through J to meet CG at K.',
		officialText: `${sourceNote}\n7. Mark J as the midpoint of CF. Draw JK parallel to AB meeting CG at K.`,
		adds: [
			seg('seg-CF', P.C, P.F, 'guide', timing(0, 0.35)),
			tick('tick-CJ', midpoint(P.C, P.J), 'horizontal'),
			tick('tick-JF', midpoint(P.J, P.F), 'horizontal'),
			point('J', 'e', timing(0.25, 0.6)),
			seg('seg-JK', P.J, P.K, 'guide', timing(0.45, 0.85)),
			point('K', 'e', timing(0.8, 1))
		],
		highlights: ['seg-CF'],
		durationMs: 1900
	},
	{
		id: 'step-8',
		clause: 8,
		phase: 'moon',
		title: 'Intersection L',
		explanation:
			'L is where JK crosses HI. It will be the centre of the large construction circle for the moon.',
		officialText: `${sourceNote}\n8. Mark L at the intersection of JK and HI.`,
		adds: [point('L', 'n', timing(0, 1))],
		highlights: ['seg-JK', 'seg-HI'],
		durationMs: 1100
	},
	{
		id: 'step-9',
		clause: 9,
		phase: 'moon',
		title: 'Join J to G',
		explanation: 'Draw the diagonal JG across the upper part of the flag.',
		officialText: `${sourceNote}\n9. Join J and G.`,
		adds: [seg('seg-JG', P.J, P.G)],
		highlights: [],
		durationMs: 1200
	},
	{
		id: 'step-10',
		clause: 10,
		phase: 'moon',
		title: 'Intersection M',
		explanation:
			'Where JG crosses HI is M. Together with L and N it fixes the radii used by the lunar arcs.',
		officialText: `${sourceNote}\n10. Mark M at the intersection of JG and HI.`,
		adds: [point('M', 'ne')],
		highlights: ['seg-JG', 'seg-HI'],
		durationMs: 1100
	},
	{
		id: 'step-11',
		clause: 11,
		phase: 'moon',
		title: 'Drop the perpendicular and mark N',
		explanation:
			'Drop a perpendicular from M to BD. Swing that same distance down from M on HI with a compass to locate N. So MN equals the distance from M to BD.',
		officialText: `${sourceNote}\n11. From M draw a perpendicular to BD. With that distance, mark N on HI below M such that MN equals the perpendicular distance from M to BD.`,
		adds: [
			seg('seg-M-foot', P.M, nc.footFromMToBD, 'guide', timing(0, 0.45)),
			arc(
				'arc-compass-M',
				P.M,
				nc.lengths.MN,
				angleOf(nc.footFromMToBD, P.M),
				angleOf(P.N, P.M),
				'guide',
				timing(0.4, 0.8)
			),
			point('N', 'w', timing(0.75, 1))
		],
		highlights: ['seg-BD', 'seg-HI'],
		durationMs: 1900
	},
	{
		id: 'step-12',
		clause: 12,
		phase: 'moon',
		title: 'Horizontal through M',
		explanation:
			'Mark O on AC level with M. Draw the horizontal line through O and M, extending to the right past where Q will fall.',
		officialText: `${sourceNote}\n12. Mark O on AC level with M. Draw a horizontal line through M extending to the right.`,
		adds: [point('O', 'w'), seg('seg-OM', P.O, vec(0.64, P.M.y))],
		highlights: [],
		durationMs: 1400
	},
	{
		id: 'step-13',
		clause: 13,
		phase: 'moon',
		title: 'Circle around L cuts P and Q',
		explanation:
			'With centre L and radius LN draw the lower semicircle from the left end of its diameter to the right. It crosses line OM at P and Q.',
		officialText: `${sourceNote}\n13. With centre L and radius LN draw a semicircle below line OM. It intersects OM at P and Q.`,
		adds: [
			seg('seg-LN', P.L, P.N, 'guide', timing(0, 0.18)),
			arc(
				'arc-13',
				nc.arcs.arc13.c,
				nc.arcs.arc13.r,
				nc.arcs.arc13.from,
				nc.arcs.arc13.to,
				'outline',
				timing(0.15, 0.85)
			),
			point('P', 'sw', timing(0.8, 1)),
			point('Q', 'e', timing(0.8, 1))
		],
		highlights: ['seg-LN'],
		durationMs: 2100
	},
	{
		id: 'step-14',
		clause: 14,
		phase: 'moon',
		title: 'Smaller semicircle from M',
		explanation:
			'With centre M and radius MQ draw a lower semicircle from P to Q. Its arc forms the lower edge of the crescent.',
		officialText: `${sourceNote}\n14. With centre M and radius MQ draw a semicircle below line OM from P to Q.`,
		adds: [
			seg('seg-MQ', P.M, P.Q, 'guide', timing(0, 0.2)),
			arc(
				'arc-14',
				nc.arcs.arc14.c,
				nc.arcs.arc14.r,
				nc.arcs.arc14.from,
				nc.arcs.arc14.to,
				'outline',
				timing(0.15, 1)
			)
		],
		highlights: ['seg-MQ'],
		durationMs: 1800
	},
	{
		id: 'step-15',
		clause: 15,
		phase: 'moon',
		title: 'Points R, S and T',
		explanation:
			'With centre N and radius NM draw an arc over the top through M. It meets the circle around L at R and S. Join R to S; T is where RS crosses HI.',
		officialText: `${sourceNote}\n15. With centre N and radius NM draw an arc above MN from S to R through M. Join RS and mark T where RS meets HI.`,
		adds: [
			arc(
				'arc-15',
				nc.arcs.arc15.c,
				nc.arcs.arc15.r,
				nc.arcs.arc15.from,
				nc.arcs.arc15.to,
				'guide',
				timing(0, 0.65)
			),
			point('R', 'sw', timing(0.6, 0.85)),
			point('S', 'se', timing(0.6, 0.85)),
			seg('seg-RS', P.R, P.S, 'guide', timing(0.75, 1)),
			point('T', 'ne', timing(0.9, 1))
		],
		highlights: ['arc-13'],
		durationMs: 2100
	},
	{
		id: 'step-16',
		clause: 16,
		phase: 'moon',
		title: 'Upper semicircle around T',
		explanation:
			'With centre T and radius TS draw an upper semicircle from S to R. It sets the reach of the eight moon rays.',
		officialText: `${sourceNote}\n16. With centre T and radius TS draw an upper semicircle from S to R.`,
		adds: [
			seg('seg-TS', P.T, P.S, 'guide', timing(0, 0.2)),
			arc(
				'arc-16',
				nc.arcs.arc16.c,
				nc.arcs.arc16.r,
				nc.arcs.arc16.from,
				nc.arcs.arc16.to,
				'guide',
				timing(0.15, 1)
			)
		],
		highlights: ['seg-TS'],
		durationMs: 1700
	},
	{
		id: 'step-17',
		clause: 17,
		phase: 'moon',
		title: 'Arc of radius TM',
		explanation:
			'With centre T and radius TM draw the arc between its two crossings with the circle around L, passing over the top. It marks the outer reach of the moon triangles.',
		officialText: `${sourceNote}\n17. With centre T and radius TM draw an arc between its intersections with the circle of centre L and radius LN, passing over the top.`,
		adds: [
			seg('seg-TM', P.T, P.M, 'guide', timing(0, 0.2)),
			arc(
				'arc-17',
				nc.arcs.arc17.c,
				nc.arcs.arc17.r,
				nc.arcs.arc17.from,
				nc.arcs.arc17.to,
				'guide',
				timing(0.15, 1)
			)
		],
		highlights: ['seg-TM'],
		durationMs: 1700
	},
	{
		id: 'step-18',
		clause: 18,
		phase: 'moon',
		title: 'The moon',
		explanation:
			'Draw eight equal triangles with bases on radius TM and apexes on radius TS, then fill the disc and crescent white. Until the border step they carry a light crimson tint against the paper.',
		officialText: `${sourceNote}\n18. Draw eight equal triangles with their bases on TM and apexes on TS. Fill the moon white, using the space between arcs 14 and LN for the crescent.`,
		adds: [
			...nc.moonTriangles.map((tri, i) =>
				fillPolygon(`fill-moon-tri-${i}`, tri, 'white', timing(i * 0.075, i * 0.075 + 0.14))
			),
			fillPath('fill-moon-disc', circlePath(nc.moonDisc.c, nc.moonDisc.r), 'white', timing(0.7, 1)),
			fillPath('fill-moon-crescent', nc.crescent, 'white', timing(0.7, 1))
		],
		highlights: ['arc-14', 'arc-16', 'arc-17'],
		focus: moonFocus(),
		durationMs: 3800
	},
	{
		id: 'step-19',
		clause: 19,
		phase: 'sun',
		title: 'Midpoint U and line UV',
		explanation:
			'U is the midpoint of AF. Draw a horizontal through U to meet BE at V. This lower frame locates the sun.',
		officialText: `${sourceNote}\n19. Mark U as the midpoint of AF. Draw UV parallel to AB meeting BE at V.`,
		adds: [
			seg('seg-AF', P.A, P.F, 'guide', timing(0, 0.25)),
			seg('seg-BE', P.B, P.E, 'guide', timing(0, 0.25)),
			point('U', 'w', timing(0.2, 0.55)),
			seg('seg-UV', P.U, P.V, 'guide', timing(0.4, 0.8)),
			point('V', 'e', timing(0.75, 1))
		],
		highlights: ['seg-AF', 'seg-BE'],
		durationMs: 1800
	},
	{
		id: 'step-20',
		clause: 20,
		phase: 'sun',
		title: 'Sun centre W and inner circle',
		explanation:
			'W is the intersection of HI and UV. Draw a circle around W with radius MN; it fixes the inner vertices of the sun.',
		officialText: `${sourceNote}\n20. Mark W at the intersection of HI and UV. Draw a circle of radius MN with centre W.`,
		adds: [
			point('W', 's', timing(0, 0.35)),
			circle('circle-inner', nc.innerCircle.c, nc.innerCircle.r, 'guide', timing(0.3, 1))
		],
		highlights: [],
		durationMs: 1600
	},
	{
		id: 'step-21',
		clause: 21,
		phase: 'sun',
		title: 'Outer circle',
		explanation:
			'Draw a second concentric circle around W with radius LN. The apexes of the sun sit on this outer circle.',
		officialText: `${sourceNote}\n21. Draw a circle of radius LN with centre W.`,
		adds: [circle('circle-outer', nc.outerCircle.c, nc.outerCircle.r, 'guide', timing(0, 1))],
		highlights: [],
		durationMs: 1600
	},
	{
		id: 'step-22',
		clause: 22,
		phase: 'sun',
		title: 'The sun',
		explanation:
			'Build twelve equal rays one by one and fill the resulting 24-vertex star white. Two apexes lie on HI, as the clause requires.',
		officialText: `${sourceNote}\n22. Draw twelve equal triangles with apexes on the outer circle at 30° intervals and bases on the inner circle, then fill the sun white.`,
		adds: [
			...nc.sunTriangles.map((tri, i) =>
				fillPolygon(`fill-sun-tri-${i}`, tri, 'white', timing(i * 0.05, i * 0.05 + 0.1))
			),
			fillPolygon('fill-sun', nc.sunStar, 'white', timing(0.68, 1))
		],
		highlights: ['circle-inner', 'circle-outer', 'seg-HI'],
		focus: sunFocus(),
		durationMs: 4200
	},
	{
		id: 'step-23',
		clause: 23,
		phase: 'border',
		title: 'Crimson field and blue border',
		explanation:
			'Fill the pennant A–B–E–G–C crimson. Offset the outline outward by TN with mitred corners and place the blue border beneath it; the compass stop TN sets the border width.',
		officialText: `${sourceNote}\n23. Fill the body A, B, E, G, C with crimson. Construct the blue border by offsetting every side outward by TN, with mitred corners.`,
		adds: [
			seg('seg-TN', P.T, P.N, 'guide', timing(0, 0.3)),
			tick('mark-TN-T', P.T, 'horizontal', 0.02),
			tick('mark-TN-N', P.N, 'horizontal', 0.02),
			fillPolygon('fill-body', nc.body, 'crimson', timing(0, 0.4)),
			fillPolygon('fill-border', nc.border, 'blue', timing(0.35, 1))
		],
		highlights: ['seg-TN'],
		durationMs: 3000
	},
	{
		id: 'step-24',
		clause: 24,
		phase: 'border',
		title: 'The finished flag',
		explanation:
			'All guides and labels fade away, leaving the clean flag: crimson field, blue border, white moon and white sun. When flown from a pole or hung by a rope, the flag is attached along the left-hand edge; this construction fixes the geometry of the cloth itself.',
		officialText: `${sourceNote}\n24. The finished flag is crimson with a blue border and white moon and sun. When flown, it is hoisted on a pole or hung from a rope along its left edge.`,
		adds: [],
		highlights: [],
		durationMs: 2000
	}
];
