import { vec } from '../../geometry/primitives';
import { circle, defineSteps, fillPath, point, segment, outlineEdge } from '../step-builder';
import { japanConstruction as jc } from './construction';

const C = jc.centre;
const corners = {
	A: vec(0, 0),
	B: vec(jc.width, 0),
	C: vec(jc.width, jc.height),
	D: vec(0, jc.height)
};

export const japanSteps = defineSteps('', [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'The 3 : 2 outline',
		explanation: 'Draw the rectangle whose height to length is 2 to 3.',
		measures: [{ label: 'height : length', value: '2 : 3' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('field-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.25 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.2, end: 0.35 } }),
			segment('field-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.5 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.45, end: 0.6 } }),
			segment('field-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.75 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.7, end: 0.85 } }),
			segment('field-left', corners.D, corners.A, { timing: { start: 0.75, end: 1 } }),
			outlineEdge('outline-edge', jc.field, { timing: { start: 1, end: 1 } })
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'centre',
		kind: 'explainer',
		title: 'The diagonals',
		explanation: 'Join opposite corners to find where the two diagonals cross.',
		adds: [
			segment('diag-AC', corners.A, corners.C, { timing: { start: 0, end: 0.6 } }),
			segment('diag-BD', corners.B, corners.D, { timing: { start: 0.35, end: 0.95 } })
		],
		durationMs: 1400
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'centre',
		kind: 'explainer',
		title: 'Find the centre',
		explanation: 'The diagonals cross at the exact centre of the field.',
		measures: [{ label: 'centre', value: '(0.75, 0.5)' }],
		adds: [point('pt-O', C, 'O', 'ne', { timing: { start: 0, end: 0.4 } })],
		highlights: ['diag-AC', 'diag-BD'],
		durationMs: 1200
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'sun',
		kind: 'explainer',
		title: 'The sun circle',
		explanation: 'Draw a circle at the centre with a diameter of three fifths of the height.',
		measures: [{ label: 'diameter', value: '3/5 H' }],
		adds: [
			circle('disc-outline', C, jc.discRadius, {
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
		phase: 'sun',
		kind: 'explainer',
		title: 'Fill the sun red',
		explanation: 'With the circle in place, fill the sun disc red.',
		measures: [{ label: 'diameter', value: '3/5 H' }],
		adds: [fillPath('disc', jc.disc, 'red', { layer: 2, timing: { start: 0, end: 1 } })],
		highlights: ['disc-outline'],
		durationMs: 1300
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'sun',
		kind: 'explainer',
		title: 'The white field',
		explanation: 'Finally fill the outlined rectangle white, leaving the red sun disc on top.',
		measures: [{ label: 'white field', value: 'H × 3/2 H' }],
		adds: [fillPath('field', jc.field, 'white', { layer: 1, timing: { start: 0, end: 1 } })],
		highlights: ['disc'],
		durationMs: 1300
	}
]);
