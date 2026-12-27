import { vec } from '../../geometry/primitives';
import {
	circle,
	defineSteps,
	dimension,
	fillPath,
	point,
	segment,
	type Timing
} from '../step-builder';
import { japanConstruction as jc } from './construction';

const C = jc.centre;
const corners = {
	A: vec(0, 0),
	B: vec(jc.width, 0),
	C: vec(jc.width, jc.height),
	D: vec(0, jc.height)
};

const edge = (id: string, a: typeof corners.A, b: typeof corners.A, time?: Timing) =>
	segment(id, a, b, time ? { timing: time } : {});

const sourceNote = '国旗及び国歌に関する法律（平成十一年法律第百二十七号） 別記第一';

export const japanSteps = defineSteps(sourceNote, [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'Make the field 3:2',
		explanation:
			'Take the hoist height H as one unit. The Schedule makes the width 3/2 H, so the flag is three units wide for every two units high.',
		officialText: ['一　寸法の割合及び日章の位置', '縦　横の三分の二'],
		measures: [
			{ label: 'Height', value: 'H', targets: ['dim-height'] },
			{ label: 'Width', value: '3/2 H', targets: ['dim-width'] }
		],
		maths: [{ label: 'Width', formula: '(3/2) H', value: '1.5 H' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			edge('field-bottom', corners.A, corners.B, { start: 0, end: 0.3 }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.25, end: 0.4 } }),
			edge('field-right', corners.B, corners.C, { start: 0.3, end: 0.55 }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.5, end: 0.65 } }),
			edge('field-top', corners.C, corners.D, { start: 0.55, end: 0.8 }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.75, end: 0.9 } }),
			edge('field-left', corners.D, corners.A, { start: 0.75, end: 1 }),
			dimension('dim-width', corners.A, corners.B, '3/2 H', -0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			dimension('dim-height', corners.A, corners.D, 'H', 0.14, {
				timing: { start: 0.75, end: 1 }
			})
		],
		durationMs: 1600
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'field',
		title: 'Find the centre',
		explanation:
			'The sun is placed at the centre of the flag. Join the midpoints of opposite sides to find O at 3/4 H from the left and 1/2 H from the bottom.',
		officialText: ['一　寸法の割合及び日章の位置', '日章　中心　旗の中心'],
		measures: [
			{ label: 'Centre from left', value: '3/4 H', targets: ['dim-centre-x'] },
			{ label: 'Centre from bottom', value: '1/2 H', targets: ['dim-centre-y'] }
		],
		maths: [{ label: 'Centre O', formula: '(W/2, H/2)', value: '(3/4, 1/2) H' }],
		adds: [
			segment('mid-horizontal', vec(0, C.y), vec(jc.width, C.y), {
				timing: { start: 0, end: 0.55 }
			}),
			segment('mid-vertical', vec(C.x, 0), vec(C.x, jc.height), {
				timing: { start: 0.2, end: 0.75 }
			}),
			point('pt-O', C, 'O', 'ne', { timing: { start: 0.65, end: 1 } }),
			dimension('dim-centre-x', vec(0, C.y), C, '3/4 H', 0.16, {
				timing: { start: 0.7, end: 1 }
			}),
			dimension('dim-centre-y', vec(C.x, 0), C, '1/2 H', 0.1, {
				timing: { start: 0.7, end: 1 }
			})
		],
		highlights: ['field-bottom', 'field-top'],
		durationMs: 1600
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'field',
		title: 'White ground',
		explanation:
			'The Schedule names the field 地 white. Fill the 3/2 H by H rectangle with white; this is the finished white ground.',
		officialText: ['二　彩色', '地　白色'],
		measures: [{ label: 'Field size', value: '3/2 H × H', targets: ['fill-field'] }],
		adds: [fillPath('fill-field', jc.field, 'white', { layer: 20 })],
		durationMs: 1200
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'sun',
		title: 'Draw the sun circle',
		explanation:
			'The sun is a circle whose diameter is 3/5 of the height, so its radius is 3/10 H. Draw it around the centre O.',
		officialText: ['一　寸法の割合及び日章の位置', '日章　直径　縦の五分の三'],
		measures: [
			{ label: 'Diameter', value: '3/5 H', targets: ['sun-circle'] },
			{ label: 'Radius', value: '3/10 H', targets: ['sun-radius', 'dim-radius'] }
		],
		maths: [{ label: 'Radius', formula: '(1/2) × (3/5) H', value: '0.3 H' }],
		adds: [
			circle('sun-circle', C, jc.discRadius, {
				role: 'outline',
				timing: { start: 0, end: 0.75 }
			}),
			segment('sun-radius', C, vec(C.x + jc.discRadius, C.y), {
				timing: { start: 0.65, end: 1 }
			}),
			dimension('dim-radius', C, vec(C.x + jc.discRadius, C.y), '3/10 H', -0.26, {
				timing: { start: 0.75, end: 1 }
			})
		],
		highlights: ['pt-O'],
		durationMs: 1700
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'sun',
		title: 'The red sun',
		explanation:
			'The Schedule names the sun 日章 red. Fill the circle with red over the white ground to complete the Hinomaru.',
		officialText: ['二　彩色', '日章　紅色'],
		measures: [
			{ label: 'Disc diameter', value: '3/5 H', targets: ['dim-diameter'] },
			{ label: 'Centre', value: '(3/4 H, 1/2 H)', targets: ['pt-O'] }
		],
		adds: [
			fillPath('fill-sun', jc.disc, 'red', { layer: 30 }),
			dimension(
				'dim-diameter',
				vec(C.x - jc.discRadius, C.y),
				vec(C.x + jc.discRadius, C.y),
				'3/5 H',
				0.34,
				{ timing: { start: 0.1, end: 0.8 } }
			)
		],
		highlights: ['sun-circle'],
		durationMs: 1400
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'finish',
		kind: 'explainer',
		title: 'The finished flag',
		explanation:
			'The guides and labels fade away, leaving the white 3:2 field and the centred red disc of diameter 3/5 H. The Act gives only these proportions; the exact red is a customary value.',
		measures: [
			{ label: 'Ratio', value: '3 : 2' },
			{ label: 'Disc diameter', value: '3/5 H' }
		],
		durationMs: 1800
	}
]);
