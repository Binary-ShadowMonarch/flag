import { vec } from '../../geometry/primitives';
import { arc, circle, defineSteps, dimension, fillPath, point, segment } from '../step-builder';
import { pakistanConstruction as pc } from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(pc.length, 0),
	C: vec(pc.length, pc.height),
	D: vec(0, pc.height)
};
const greenCorners = {
	bottomLeft: vec(pc.green.minX, 0),
	topRight: vec(pc.green.maxX, pc.height),
	bottomRight: vec(pc.green.maxX, 0),
	topLeft: vec(pc.green.minX, pc.height)
};
const sourceNote =
	'Constituent Assembly of Pakistan, 11 August 1947, Resolution re: National Flag of the Federation of Pakistan';

export const pakistanSteps = defineSteps(sourceNote, [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: '3 : 2 field and white bar',
		explanation:
			'The resolution makes the flag a dark green rectangle in the proportion of length to width 3 : 2. The white vertical bar nearest the mast is one-fourth of the flag, leaving three-fourths green. With height H = 1, the white bar is 3/8 H wide and the green portion is 9/8 H wide.',
		officialText: [
			'A dark green rectangular flag in the proportion of length to width 3 : 2 with a white vertical bar at the mast, the green portion bearing a white crescent in the centre and a five pointed white heraldic star.',
			'The size of the white portion being one-fourth the size of the flag, nearest the mast, the remainder three-fourths being dark green.'
		],
		measures: [
			{ label: 'Length', value: '3/2 H', targets: ['dim-length'] },
			{ label: 'White bar', value: '3/8 H', targets: ['dim-white'] },
			{ label: 'Green width', value: '9/8 H' }
		],
		maths: [
			{ label: 'Length', formula: '(3/2) H', value: '1.5 H' },
			{ label: 'White width', formula: 'L / 4', value: '0.375 H' }
		],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.25 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.2, end: 0.35 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.5 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.45, end: 0.6 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.75 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.7, end: 0.85 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 1 } }),
			segment('white-seam', greenCorners.bottomLeft, greenCorners.topLeft, {
				timing: { start: 0.55, end: 0.95 }
			}),
			dimension('dim-length', corners.A, corners.B, '3/2 H', -0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			dimension('dim-white', corners.A, greenCorners.bottomLeft, '3/8 H', -0.27, {
				timing: { start: 0.75, end: 1 }
			})
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'field',
		title: 'Diagonal, A and B',
		explanation:
			'Draw the diagonal of the green portion from its top-right corner to its bottom-left corner. Point A is the centre of the green portion; point B lies on the diagonal 13/20 H from the top-right corner.',
		officialText: [
			'Draw the diagonal from the top right hand corner to the bottom left corner of the green portion. On this diagonal establish two points “A” and “B”. Point “A” at a distance equidistant from top right and bottom left hand corners of the green portion, i.e., the centre of the green portion. Point “B” at a distance from the top right hand corner equal to 13/20th the width of the flag.'
		],
		measures: [
			{ label: 'Diagonal', value: '√( (9/8)² + 1² ) H', targets: ['diagonal'] },
			{ label: 'A', value: 'green centre' },
			{ label: 'B from top right', value: '13/20 H', targets: ['pt-B'] }
		],
		maths: [
			{ label: 'A', formula: '(white + green/2, H/2)', value: '(0.9375, 0.5) H' },
			{ label: 'Diagonal length', formula: '√(1.125² + 1²)', value: '1.5052 H' },
			{ label: 'B', formula: 'topRight + (13/20 H) û', value: '(1.0142, 0.5682) H' }
		],
		adds: [
			segment('diagonal', pc.diagonal.from, pc.diagonal.to, {
				timing: { start: 0, end: 0.65 }
			}),
			point('pt-A-green', pc.A, 'A', 'sw', { timing: { start: 0.55, end: 0.8 } }),
			point('pt-B-green', pc.B, 'B', 'ne', { timing: { start: 0.75, end: 1 } })
		],
		durationMs: 1700
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'crescent',
		title: 'Outer crescent arc',
		explanation:
			'With centre A and radius 3/10 H draw the outer arc of the crescent. It meets the diagonal again on the top-right side, fixing where the star tip will sit.',
		officialText: [
			'With centre point “A” and radius 3/10th the width of the flag describe the arc of a circle.'
		],
		measures: [
			{ label: 'Outer radius', value: '3/10 H', targets: ['dim-outer-radius', 'outer-circle'] },
			{ label: 'Centre', value: 'A', targets: ['pt-A-green'] }
		],
		maths: [{ label: 'r outer', formula: '3/10 H', value: '0.3 H' }],
		adds: [
			circle('outer-circle', pc.outer.c, pc.outer.r, {
				role: 'guide',
				timing: { start: 0, end: 0.45 }
			}),
			arc('outer-arc', pc.outer.c, pc.outer.r, pc.outer.arc.from, pc.outer.arc.to, {
				role: 'outline',
				timing: { start: 0.25, end: 0.9 }
			}),
			dimension(
				'dim-outer-radius',
				pc.outer.c,
				vec(pc.outer.c.x - pc.outer.r, pc.outer.c.y),
				'3/10 H',
				-0.25,
				{ timing: { start: 0.7, end: 1 } }
			)
		],
		durationMs: 1700
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'crescent',
		title: 'Inner arc and crescent horns',
		explanation:
			'With centre B and radius 1/4 H draw the second arc. The two arcs meet at the crescent horns; the enclosure they make is the crescent, opening towards the top-right corner.',
		officialText: [
			'With centre point “B” and radius 1/4th the width of the flag describe a second arc. The enclosures made by these two arcs form the crescent.'
		],
		measures: [
			{ label: 'Inner radius', value: '1/4 H', targets: ['inner-circle', 'inner-arc'] },
			{ label: 'Horns', value: 'circle intersections', targets: ['pt-horn-1', 'pt-horn-2'] }
		],
		maths: [
			{ label: 'r inner', formula: '1/4 H', value: '0.25 H' },
			{ label: 'Horns', formula: 'circle(A, 3/10 H) ∩ circle(B, 1/4 H)' }
		],
		adds: [
			circle('inner-circle', pc.inner.c, pc.inner.r, {
				role: 'guide',
				timing: { start: 0, end: 0.4 }
			}),
			arc('inner-arc', pc.inner.c, pc.inner.r, pc.inner.arc.from, pc.inner.arc.to, {
				role: 'outline',
				timing: { start: 0.2, end: 0.8 }
			}),
			point('pt-horn-1', pc.horns[0], 'H1', 'nw', { timing: { start: 0.7, end: 0.9 } }),
			point('pt-horn-2', pc.horns[1], 'H2', 'se', { timing: { start: 0.75, end: 0.95 } })
		],
		highlights: ['outer-arc', 'pt-B-green'],
		durationMs: 1700
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'star',
		title: 'Star circle on the diagonal',
		explanation:
			'The star circle has radius 1/10 H. One star point lies on the diagonal pointing to the top-right corner, with its tip where the larger crescent arc cuts the diagonal; the star centre is one radius back along the diagonal.',
		officialText: [
			'The dimensions of the five pointed white heraldic star are determined by drawing a circle 1/10th the width of the flag. The circle surrounds the five points of the heraldic star. The star lies with one point on the diagonal and pointing to the top right hand corner of the flag. The tip of this point lies on the diagonal at a point where the larger arc of the crescent, if completed, cuts the diagonal.'
		],
		measures: [
			{ label: 'Star circle radius', value: '1/10 H', targets: ['star-circle', 'dim-star-radius'] },
			{ label: 'Tip on diagonal', value: '0.3 H from A', targets: ['pt-star-tip'] }
		],
		maths: [
			{ label: 'Tip', formula: 'A + (3/10 H) û', value: '(1.1617, 0.6993) H' },
			{ label: 'Centre', formula: 'tip − (1/10 H) û', value: '(1.0870, 0.6329) H' }
		],
		adds: [
			point('pt-star-tip', pc.starTip, 'S', 'ne', { timing: { start: 0, end: 0.3 } }),
			circle('star-circle', pc.starCircle.c, pc.starCircle.r, {
				role: 'outline',
				timing: { start: 0.2, end: 0.8 }
			}),
			dimension(
				'dim-star-radius',
				pc.starCircle.c,
				vec(pc.starCircle.c.x + pc.starCircle.r, pc.starCircle.c.y),
				'1/10 H',
				0.3,
				{ timing: { start: 0.75, end: 1 } }
			)
		],
		highlights: ['outer-arc', 'pt-A-green'],
		durationMs: 1700
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'star',
		title: 'The five-pointed heraldic star',
		explanation:
			'Place the five star points on the circle with one point on the diagonal facing the top-right corner, then join alternating points to make the heraldic star. Its inner vertices are the intersections of those chords.',
		officialText: [
			'The circle surrounds the five points of the heraldic star. The star lies with one point on the diagonal and pointing to the top right hand corner of the flag.'
		],
		measures: [
			{ label: 'Star points', value: '5', targets: ['fill-star'] },
			{ label: 'Inner radius', value: '0.382 × R', targets: ['fill-star'] }
		],
		maths: [
			{ label: 'Point spacing', formula: '360° / 5', value: '72°' },
			{ label: 'Inner ratio', formula: '(3 − √5) / 2', value: '0.381966' }
		],
		adds: [
			...pc.starPoints.map((pointAt, index) =>
				point(`pt-star-${index}`, pointAt, `S${index + 1}`, 'ne', {
					timing: { start: index * 0.08, end: index * 0.08 + 0.2 }
				})
			),
			fillPath('fill-star', pc.starPath, 'white', { layer: 40 })
		],
		highlights: ['star-circle'],
		durationMs: 1800
	},
	{
		id: 'step-7',
		clause: 7,
		phase: 'finish',
		title: 'Dark green, white crescent and star',
		explanation:
			'The finished flag has the white hoist bar and dark green remainder, with the white crescent and star in the green portion. The Resolution names the colours without numerical values, so the dark green hex is approximate.',
		officialText: [
			'A dark green rectangular flag ... with a white vertical bar at the mast, the green portion bearing a white crescent in the centre and a five pointed white heraldic star.',
			'The size of the white portion being one-fourth the size of the flag, nearest the mast, the remainder three-fourths being dark green.'
		],
		measures: [
			{ label: 'Ratio', value: '3 : 2' },
			{ label: 'Colours', value: 'Dark green · White' }
		],
		adds: [
			fillPath('fill-white-field', pc.whiteField, 'white', { layer: 10 }),
			fillPath('fill-green-field', pc.greenField, 'green', { layer: 20 }),
			fillPath('fill-crescent', pc.crescentPath, 'white', { layer: 30 })
		],
		highlights: ['fill-star', 'outer-arc', 'inner-arc'],
		durationMs: 1800
	}
]);
