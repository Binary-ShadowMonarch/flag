import { vec } from '../../geometry/primitives';
import { circle, defineSteps, fillPath, point, segment, outlineEdge, tick } from '../step-builder';
import { bangladeshConstruction as bc } from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(bc.length, 0),
	C: vec(bc.length, bc.height),
	D: vec(0, bc.height)
};
const guideX = bc.centre.x;

export const bangladeshSteps = defineSteps('', [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'The 10 : 6 outline',
		explanation: 'Draw the rectangle with length to height 10 to 6.',
		measures: [{ label: 'length : height', value: '10 : 6' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('field-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.25 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.2, end: 0.35 } }),
			segment('field-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.5 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.45, end: 0.6 } }),
			segment('field-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.75 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.7, end: 0.85 } }),
			segment('field-left', corners.D, corners.A, { timing: { start: 0.75, end: 1 } }),
			outlineEdge('outline-edge', bc.field, { timing: { start: 1, end: 1 } })
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'field',
		kind: 'explainer',
		title: 'Mark nine twentieths',
		explanation: 'Mark the point X on the bottom edge at 9/20 of the length from the hoist.',
		measures: [{ label: 'x', value: '9/20 L = 0.75' }],
		adds: [
			tick('mark-x', vec(guideX, 0), 'vertical'),
			point('pt-X', vec(guideX, 0), 'X', 'se', { timing: { start: 0.3, end: 1 } })
		],
		durationMs: 1300
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'field',
		kind: 'explainer',
		title: 'Perpendicular and midline',
		explanation:
			'Raise a perpendicular at X and draw the horizontal midline; their crossing is the disc centre O.',
		measures: [{ label: 'y', value: 'H/2' }],
		adds: [
			segment('guide-x', vec(guideX, 0), vec(guideX, bc.height), {
				timing: { start: 0, end: 0.6 }
			}),
			segment('guide-y', vec(0, bc.height / 2), vec(bc.length, bc.height / 2), {
				timing: { start: 0.35, end: 0.85 }
			}),
			point('pt-O', bc.centre, 'O', 'ne', { timing: { start: 0.75, end: 1 } })
		],
		highlights: ['pt-X'],
		durationMs: 1500
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'disc',
		kind: 'explainer',
		title: 'The disc circle',
		explanation:
			'Draw a circle at O with radius one fifth of the length. It sits toward the hoist so it looks centred in flight.',
		measures: [{ label: 'radius', value: 'L/5 = 1/3' }],
		adds: [
			circle('disc-outline', bc.centre, bc.radius, {
				role: 'outline',
				timing: { start: 0, end: 1 }
			})
		],
		highlights: ['pt-O'],
		durationMs: 1500
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'disc',
		kind: 'explainer',
		title: 'Green field, red disc',
		explanation: 'With every outline fixed, fill the rectangle green and the disc red.',
		measures: [
			{ label: 'field', value: 'green' },
			{ label: 'disc', value: 'red' }
		],
		adds: [
			fillPath('field', bc.field, 'green', { layer: 1, timing: { start: 0, end: 0.45 } }),
			fillPath('disc', bc.disc, 'red', { layer: 2, timing: { start: 0.4, end: 1 } })
		],
		highlights: ['disc-outline'],
		durationMs: 1500
	}
]);
