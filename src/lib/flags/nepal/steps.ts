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
import { circlePath, polygonPath } from '../../geometry/shapes';
import type { LabelDir, PathCommand, Primitive, PrimitiveRole, Step } from '../types';
import {
	arc,
	circle,
	defineSteps,
	fillPath,
	fillPolygon,
	point,
	segment,
	outlineEdge,
	tick,
	type Timing
} from '../step-builder';
import { nepalConstruction as nc } from './construction';

const P = nc.points;

const pt = (name: keyof typeof P, labelDir: LabelDir, time?: Timing): Primitive =>
	point(`pt-${name}`, P[name], name, labelDir, time ? { timing: time } : {});

const seg = (
	id: string,
	a: Vec2,
	b: Vec2,
	role: PrimitiveRole = 'guide',
	time?: Timing
): Primitive => segment(id, a, b, time ? { role, timing: time } : { role });

const arcP = (
	id: string,
	c: Vec2,
	r: number,
	from: number,
	to: number,
	role: PrimitiveRole = 'guide',
	time?: Timing
): Primitive => arc(id, c, r, from, to, time ? { role, timing: time } : { role });

const circleP = (
	id: string,
	c: Vec2,
	r: number,
	role: PrimitiveRole = 'guide',
	time?: Timing
): Primitive => circle(id, c, r, time ? { role, timing: time } : { role });

const fillPoly = (
	id: string,
	points: Vec2[],
	color: string,
	time: Timing | undefined,
	layer: number
): Primitive => fillPolygon(id, points, color, { layer, ...(time ? { timing: time } : {}) });

const fillP = (
	id: string,
	path: PathCommand[],
	color: string,
	time: Timing | undefined,
	layer: number
): Primitive => fillPath(id, path, color, { layer, ...(time ? { timing: time } : {}) });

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

const stepExtras: Record<string, Pick<Step, 'measures' | 'maths'>> = {
	'step-1': {
		measures: [{ label: 'Base AB', value: '1 unit' }],
		maths: [{ label: 'AB', formula: 'base length', value: '1' }]
	},
	'step-2': {
		measures: [
			{ label: 'AC', value: '4/3 AB' },
			{ label: 'AD', value: 'AB' }
		],
		maths: [
			{ label: 'AC', formula: '4/3 AB', value: '4/3' },
			{ label: 'AD', formula: 'AB', value: '1' }
		]
	},
	'step-3': {
		measures: [{ label: 'BE', value: 'AB' }],
		maths: [{ label: 'BE', formula: 'AB', value: '1' }]
	},
	'step-4': {
		measures: [{ label: 'FG', value: 'AB' }],
		maths: [{ label: 'FG', formula: 'AB', value: '1' }]
	},
	'step-6': {
		measures: [{ label: 'AH', value: '1/4 AB' }],
		maths: [{ label: 'AH', formula: '1/4 AB', value: '0.25' }]
	},
	'step-7': {
		measures: [{ label: 'J midpoint of CF', value: 'CJ = JF' }],
		maths: [{ label: 'J', formula: '(C + F) / 2', value: 'midpoint' }]
	},
	'step-8': {
		measures: [{ label: 'Point L', value: 'JK ∩ HI' }],
		maths: [{ label: 'L', formula: 'JK ∩ HI' }]
	},
	'step-10': {
		measures: [{ label: 'Point M', value: 'JG ∩ HI' }],
		maths: [{ label: 'M', formula: 'JG ∩ HI' }]
	},
	'step-11': {
		measures: [{ label: 'MN', value: 'distance from M to BD' }],
		maths: [{ label: 'MN', formula: 'd(M, BD)' }]
	},
	'step-12': {
		measures: [{ label: 'OM', value: 'parallel to AB' }],
		maths: [{ label: 'O', formula: 'AC at level M' }]
	},
	'step-13': {
		measures: [{ label: 'LP = LQ', value: 'LN' }],
		maths: [{ label: 'LP, LQ', formula: 'radius LN', value: 'LN' }]
	},
	'step-14': {
		measures: [{ label: 'MP = MQ', value: 'MQ' }],
		maths: [{ label: 'MP, MQ', formula: 'radius MQ', value: 'MQ' }]
	},
	'step-15': {
		measures: [
			{ label: 'NR = NS', value: 'NM' },
			{ label: 'Point T', value: 'RS ∩ HI' }
		],
		maths: [
			{ label: 'R, S', formula: 'arc(N, NM) ∩ circle(L, LN)' },
			{ label: 'T', formula: 'RS ∩ HI' }
		]
	},
	'step-16': {
		measures: [{ label: 'Radius TS', value: 'TS' }],
		maths: [{ label: 'TS', formula: 'distance(T, S)', value: 'TS' }]
	},
	'step-17': {
		measures: [{ label: 'Radius TM', value: 'TM' }],
		maths: [{ label: 'TM', formula: 'distance(T, M)', value: 'TM' }]
	},
	'step-18': {
		measures: [{ label: 'Moon rays', value: '8 equal triangles' }],
		maths: [{ label: 'Ray base', formula: 'radius TM', value: 'TM' }]
	},
	'step-19': {
		measures: [{ label: 'AU = UF', value: '1/2 AF' }],
		maths: [{ label: 'U', formula: '(A + F) / 2', value: 'midpoint' }]
	},
	'step-20': {
		measures: [
			{ label: 'Point W', value: 'HI ∩ UV' },
			{ label: 'Inner radius', value: 'MN' }
		],
		maths: [
			{ label: 'W', formula: 'HI ∩ UV' },
			{ label: 'r inner', formula: 'MN', value: 'MN' }
		]
	},
	'step-21': {
		measures: [{ label: 'Outer radius', value: 'LN' }],
		maths: [{ label: 'r outer', formula: 'LN', value: 'LN' }]
	},
	'step-22': {
		measures: [{ label: 'Sun rays', value: '12 rays at 30°' }],
		maths: [{ label: 'Apex spacing', formula: '360° / 12', value: '30°' }]
	},
	'step-23': {
		measures: [{ label: 'Border offset', value: 'TN' }],
		maths: [{ label: 'Border width', formula: 'TN', value: 'TN' }]
	},
	'step-24': {
		measures: [
			{ label: 'Width : height', value: '1 : 1.219' },
			{ label: 'Colours', value: 'Crimson · Blue · White' }
		]
	}
};

export const nepalSteps: Step[] = defineSteps(sourceNote, [
	{
		id: 'step-1',
		clause: 1,
		phase: 'shape',
		title: 'Start with AB',
		explanation:
			'Set out a horizontal baseline AB. Every later measurement is a fraction or multiple of this single length, which we call one unit.',
		officialText:
			'1. Draw a straight line AB of any length from the lower left corner of the flag.',
		adds: [pt('A', 'sw'), seg('seg-AB', P.A, P.B), pt('B', 'se')],
		durationMs: 1300
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'shape',
		title: 'Raise AC and mark D',
		explanation:
			'At A erect a perpendicular AC equal to 4/3 AB. Mark D on AC so that AD equals AB, then join B to D.',
		officialText:
			'2. Draw a line AC perpendicular to AB at A such that AC = 4/3 AB. Mark D on AC such that AD = AB, and join BD.',
		adds: [
			seg('seg-AC', P.A, P.C),
			pt('C', 'nw'),
			pt('D', 'nw'),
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
		officialText:
			'3. On BD mark point E such that BE = AB, using a compass arc of radius AB drawn from B.',
		adds: [
			arcP('arc-compass-B', P.B, 1, (3 * Math.PI) / 4, Math.PI, 'guide', {
				start: 0,
				end: 0.6
			}),
			pt('E', 'se', { start: 0.55, end: 1 })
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
		officialText:
			'4. Mark F on AC level with E. From F draw FG parallel to AB such that FG = AB, and mark G.',
		adds: [pt('F', 'w'), seg('seg-FG', P.F, P.G), pt('G', 'e')],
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
		officialText: '5. Join C and G. The outline of the double-pennant is now complete.',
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
		officialText:
			'6. Mark H on AB such that AH = 1/4 AB. Draw a line through H perpendicular to AB meeting CG at I.',
		adds: [pt('H', 's'), seg('seg-HI', P.H, P.I), pt('I', 'e')],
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
		officialText: '7. Mark J as the midpoint of CF. Draw JK parallel to AB meeting CG at K.',
		adds: [
			seg('seg-CF', P.C, P.F, 'guide', { start: 0, end: 0.35 }),
			tick('tick-CJ', midpoint(P.C, P.J), 'horizontal'),
			tick('tick-JF', midpoint(P.J, P.F), 'horizontal'),
			pt('J', 'e', { start: 0.25, end: 0.6 }),
			seg('seg-JK', P.J, P.K, 'guide', { start: 0.45, end: 0.85 }),
			pt('K', 'e', { start: 0.8, end: 1 })
		],
		durationMs: 1900
	},
	{
		id: 'step-8',
		clause: 8,
		phase: 'moon',
		title: 'Intersection L',
		explanation:
			'L is where JK crosses HI. It will be the centre of the large construction circle for the moon.',
		officialText: '8. Mark L at the intersection of JK and HI.',
		adds: [pt('L', 'n', { start: 0, end: 1 })],
		highlights: ['seg-JK', 'seg-HI'],
		durationMs: 1100
	},
	{
		id: 'step-9',
		clause: 9,
		phase: 'moon',
		title: 'Join J to G',
		explanation: 'Draw the diagonal JG across the upper part of the flag.',
		officialText: '9. Join J and G.',
		adds: [seg('seg-JG', P.J, P.G)],
		durationMs: 1200
	},
	{
		id: 'step-10',
		clause: 10,
		phase: 'moon',
		title: 'Intersection M',
		explanation:
			'Where JG crosses HI is M. Together with L and N it fixes the radii used by the lunar arcs.',
		officialText: '10. Mark M at the intersection of JG and HI.',
		adds: [pt('M', 'ne')],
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
		officialText:
			'11. From M draw a perpendicular to BD. With that distance, mark N on HI below M such that MN equals the perpendicular distance from M to BD.',
		adds: [
			seg('seg-M-foot', P.M, nc.footFromMToBD, 'guide', { start: 0, end: 0.45 }),
			arcP(
				'arc-compass-M',
				P.M,
				nc.lengths.MN,
				angleOf(nc.footFromMToBD, P.M),
				angleOf(P.N, P.M),
				'guide',
				{ start: 0.4, end: 0.8 }
			),
			pt('N', 'w', { start: 0.75, end: 1 })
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
		officialText:
			'12. Mark O on AC level with M. Draw a horizontal line through M extending to the right.',
		adds: [pt('O', 'w'), seg('seg-OM', P.O, vec(0.64, P.M.y))],
		durationMs: 1400
	},
	{
		id: 'step-13',
		clause: 13,
		phase: 'moon',
		title: 'Circle around L cuts P and Q',
		explanation:
			'With centre L and radius LN draw the lower semicircle from the left end of its diameter to the right. It crosses line OM at P and Q.',
		officialText:
			'13. With centre L and radius LN draw a semicircle below line OM. It intersects OM at P and Q.',
		adds: [
			seg('seg-LN', P.L, P.N, 'guide', { start: 0, end: 0.18 }),
			arcP(
				'arc-13',
				nc.arcs.arc13.c,
				nc.arcs.arc13.r,
				nc.arcs.arc13.from,
				nc.arcs.arc13.to,
				'outline',
				{ start: 0.15, end: 0.85 }
			),
			pt('P', 'sw', { start: 0.8, end: 1 }),
			pt('Q', 'e', { start: 0.8, end: 1 })
		],
		durationMs: 2100
	},
	{
		id: 'step-14',
		clause: 14,
		phase: 'moon',
		title: 'Smaller semicircle from M',
		explanation:
			'With centre M and radius MQ draw a lower semicircle from P to Q. Its arc forms the lower edge of the crescent.',
		officialText: '14. With centre M and radius MQ draw a semicircle below line OM from P to Q.',
		adds: [
			seg('seg-MQ', P.M, P.Q, 'guide', { start: 0, end: 0.2 }),
			arcP(
				'arc-14',
				nc.arcs.arc14.c,
				nc.arcs.arc14.r,
				nc.arcs.arc14.from,
				nc.arcs.arc14.to,
				'outline',
				{ start: 0.15, end: 1 }
			)
		],
		durationMs: 1800
	},
	{
		id: 'step-15',
		clause: 15,
		phase: 'moon',
		title: 'Points R, S and T',
		explanation:
			'With centre N and radius NM draw an arc over the top through M. It meets the circle around L at R and S. Join R to S; T is where RS crosses HI.',
		officialText:
			'15. With centre N and radius NM draw an arc above MN from S to R through M. Join RS and mark T where RS meets HI.',
		adds: [
			arcP(
				'arc-15',
				nc.arcs.arc15.c,
				nc.arcs.arc15.r,
				nc.arcs.arc15.from,
				nc.arcs.arc15.to,
				'guide',
				{ start: 0, end: 0.65 }
			),
			pt('R', 'sw', { start: 0.6, end: 0.85 }),
			pt('S', 'se', { start: 0.6, end: 0.85 }),
			seg('seg-RS', P.R, P.S, 'guide', { start: 0.75, end: 1 }),
			pt('T', 'ne', { start: 0.9, end: 1 })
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
		officialText: '16. With centre T and radius TS draw an upper semicircle from S to R.',
		adds: [
			seg('seg-TS', P.T, P.S, 'guide', { start: 0, end: 0.2 }),
			arcP(
				'arc-16',
				nc.arcs.arc16.c,
				nc.arcs.arc16.r,
				nc.arcs.arc16.from,
				nc.arcs.arc16.to,
				'guide',
				{ start: 0.15, end: 1 }
			)
		],
		durationMs: 1700
	},
	{
		id: 'step-17',
		clause: 17,
		phase: 'moon',
		title: 'Arc of radius TM',
		explanation:
			'With centre T and radius TM draw the arc between its two crossings with the circle around L, passing over the top. It marks the outer reach of the moon triangles.',
		officialText:
			'17. With centre T and radius TM draw an arc between its intersections with the circle of centre L and radius LN, passing over the top.',
		adds: [
			seg('seg-TM', P.T, P.M, 'guide', { start: 0, end: 0.2 }),
			arcP(
				'arc-17',
				nc.arcs.arc17.c,
				nc.arcs.arc17.r,
				nc.arcs.arc17.from,
				nc.arcs.arc17.to,
				'guide',
				{ start: 0.15, end: 1 }
			)
		],
		durationMs: 1700
	},
	{
		id: 'step-18',
		clause: 18,
		phase: 'moon',
		title: 'The moon',
		explanation:
			'Draw eight equal triangles with bases on radius TM and apexes on radius TS, then fill the disc and crescent white. Until the border step they carry a light crimson tint against the paper.',
		officialText:
			'18. Draw eight equal triangles with their bases on TM and apexes on TS. Fill the moon white, using the space between arcs 14 and LN for the crescent.',
		adds: [
			...nc.moonTriangles.flatMap(([a, apex, b], i) => [
				seg(`seg-moon-ray-${i}-a`, a, apex, 'outline', { start: i * 0.075, end: i * 0.075 + 0.07 }),
				seg(`seg-moon-ray-${i}-b`, apex, b, 'outline', {
					start: i * 0.075 + 0.07,
					end: i * 0.075 + 0.14
				})
			]),
			...nc.moonTriangles.map((tri, i) =>
				fillPoly(
					`fill-moon-tri-${i}`,
					tri,
					'white',
					{ start: i * 0.075, end: i * 0.075 + 0.14 },
					30
				)
			),
			fillP(
				'fill-moon-disc',
				circlePath(nc.moonDisc.c, nc.moonDisc.r),
				'white',
				{ start: 0.7, end: 1 },
				30
			),
			fillP('fill-moon-crescent', nc.crescent, 'white', { start: 0.7, end: 1 }, 30)
		],
		highlights: [],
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
		officialText: '19. Mark U as the midpoint of AF. Draw UV parallel to AB meeting BE at V.',
		adds: [
			seg('seg-AF', P.A, P.F, 'guide', { start: 0, end: 0.25 }),
			seg('seg-BE', P.B, P.E, 'guide', { start: 0, end: 0.25 }),
			pt('U', 'w', { start: 0.2, end: 0.55 }),
			seg('seg-UV', P.U, P.V, 'guide', { start: 0.4, end: 0.8 }),
			pt('V', 'e', { start: 0.75, end: 1 })
		],
		durationMs: 1800
	},
	{
		id: 'step-20',
		clause: 20,
		phase: 'sun',
		title: 'Sun centre W and inner circle',
		explanation:
			'W is the intersection of HI and UV. Draw a circle around W with radius MN; it fixes the inner vertices of the sun.',
		officialText:
			'20. Mark W at the intersection of HI and UV. Draw a circle of radius MN with centre W.',
		adds: [
			pt('W', 's', { start: 0, end: 0.35 }),
			circleP('circle-inner', nc.innerCircle.c, nc.innerCircle.r, 'guide', {
				start: 0.3,
				end: 1
			})
		],
		durationMs: 1600
	},
	{
		id: 'step-21',
		clause: 21,
		phase: 'sun',
		title: 'Outer circle',
		explanation:
			'Draw a second concentric circle around W with radius LN. The apexes of the sun sit on this outer circle.',
		officialText: '21. Draw a circle of radius LN with centre W.',
		adds: [
			circleP('circle-outer', nc.outerCircle.c, nc.outerCircle.r, 'guide', {
				start: 0,
				end: 1
			})
		],
		durationMs: 1600
	},
	{
		id: 'step-22',
		clause: 22,
		phase: 'sun',
		title: 'The sun',
		explanation:
			'Build twelve equal rays one by one and fill the resulting 24-vertex star white. Two apexes lie on HI, as the clause requires.',
		officialText:
			'22. Draw twelve equal triangles with apexes on the outer circle at 30° intervals and bases on the inner circle, then fill the sun white.',
		adds: [
			...nc.sunTriangles.flatMap(([a, apex, b], i) => [
				seg(`seg-sun-ray-${i}-a`, a, apex, 'outline', { start: i * 0.05, end: i * 0.05 + 0.05 }),
				seg(`seg-sun-ray-${i}-b`, apex, b, 'outline', {
					start: i * 0.05 + 0.05,
					end: i * 0.05 + 0.1
				})
			]),
			...nc.sunTriangles.map((tri, i) =>
				fillPoly(`fill-sun-tri-${i}`, tri, 'white', { start: i * 0.05, end: i * 0.05 + 0.1 }, 30)
			),
			fillPoly('fill-sun', nc.sunStar, 'white', { start: 0.68, end: 1 }, 30)
		],
		highlights: [],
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
		officialText:
			'23. Fill the body A, B, E, G, C with crimson. Construct the blue border by offsetting every side outward by TN, with mitred corners.',
		adds: [
			seg('seg-TN', P.T, P.N, 'guide', { start: 0, end: 0.3 }),
			tick('mark-TN-T', P.T, 'horizontal', 0.02),
			tick('mark-TN-N', P.N, 'horizontal', 0.02),
			fillPoly('fill-body', nc.body, 'crimson', { start: 0, end: 0.4 }, 20),
			fillPoly('fill-border', nc.border, 'blue', { start: 0.35, end: 1 }, 10),
			outlineEdge('outline-edge', polygonPath(nc.border), { timing: { start: 1, end: 1 } })
		],
		durationMs: 3000
	},
	{
		id: 'step-24',
		clause: 24,
		phase: 'border',
		title: 'The finished flag',
		explanation:
			'All guides and labels fade away, leaving the clean flag: crimson field, blue border, white moon and white sun. When flown from a pole or hung by a rope, the flag is attached along the left-hand edge; this construction fixes the geometry of the cloth itself.',
		officialText:
			'24. The finished flag is crimson with a blue border and white moon and sun. When flown, it is hoisted on a pole or hung from a rope along its left edge.',
		durationMs: 2000
	}
]).map((step) => {
	const extra = stepExtras[step.id];
	return extra ? { ...step, ...extra } : step;
});
