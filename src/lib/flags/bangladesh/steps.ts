import { vec } from '../../geometry/primitives';
import { circle, defineSteps, dimension, fillPath, point, segment } from '../step-builder';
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
		title: 'The green field',
		explanation: 'Draw a rectangle with length to height 10 to 6.',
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
			dimension('dim-length', corners.A, corners.B, '10/6 H', -0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			dimension('dim-height', corners.A, corners.D, 'H', 0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			fillPath('field', bc.field, 'green', { layer: 1, timing: { start: 0.2, end: 0.6 } })
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'field',
		title: 'Mark nine twentieths',
		explanation: 'Raise a perpendicular at 9/20 of the length from the hoist.',
		measures: [{ label: 'x', value: '9/20 L = 0.75' }],
		adds: [
			segment('guide-x', vec(guideX, 0), vec(guideX, bc.height), {
				timing: { start: 0, end: 1 }
			}),
			point('pt-X', vec(guideX, 0), 'X', 'se', { timing: { start: 0.7, end: 1 } })
		],
		highlights: ['field'],
		durationMs: 1500
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'field',
		title: 'Cross the midline',
		explanation: 'Draw the horizontal line through the middle; the crossing is the disc centre.',
		measures: [{ label: 'y', value: 'H/2' }],
		adds: [
			segment('guide-y', vec(0, bc.height / 2), vec(bc.length, bc.height / 2), {
				timing: { start: 0, end: 0.8 }
			}),
			point('pt-O', bc.centre, 'O', 'ne', { timing: { start: 0.65, end: 1 } })
		],
		highlights: ['guide-x'],
		durationMs: 1500
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'disc',
		title: 'The red disc',
		explanation:
			'Draw a disc with radius one fifth of the length. It sits toward the hoist so it looks centred in flight.',
		measures: [{ label: 'radius', value: 'L/5 = 1/3' }],
		adds: [
			circle('disc-outline', bc.centre, bc.radius, {
				role: 'outline',
				timing: { start: 0, end: 0.55 }
			}),
			dimension('dim-radius', bc.centre, vec(bc.centre.x + bc.radius, bc.centre.y), 'L/5', 0.2, {
				timing: { start: 0.45, end: 0.9 }
			}),
			fillPath('disc', bc.disc, 'red', { layer: 2, timing: { start: 0.35, end: 1 } })
		],
		highlights: ['pt-O'],
		durationMs: 1500
	}
]);
