import { vec } from '../../geometry/primitives';
import { circle, defineSteps, dimension, fillPath, point, segment } from '../step-builder';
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
		title: 'The white field',
		explanation: 'Draw a rectangle whose height to length is 2 to 3.',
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
			dimension('dim-height', corners.A, corners.D, 'H', 0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			dimension('dim-width', corners.A, corners.B, '3/2 H', -0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			fillPath('field', jc.field, 'white', { layer: 1, timing: { start: 0.2, end: 0.6 } })
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'centre',
		kind: 'explainer',
		title: 'Find the centre',
		explanation: 'Join the corners; the diagonals cross at the exact centre.',
		measures: [{ label: 'centre', value: '(0.75, 0.5)' }],
		adds: [
			segment('diag-AC', corners.A, corners.C, { timing: { start: 0, end: 0.5 } }),
			segment('diag-BD', corners.B, corners.D, { timing: { start: 0.3, end: 0.8 } }),
			point('pt-O', C, 'O', 'ne', { timing: { start: 0.7, end: 1 } })
		],
		highlights: ['field'],
		durationMs: 1500
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'sun',
		title: 'The sun disc',
		explanation: 'Draw a red disc at the centre with a diameter of three fifths of the height.',
		measures: [{ label: 'diameter', value: '3/5 H' }],
		adds: [
			circle('disc-outline', C, jc.discRadius, {
				role: 'outline',
				timing: { start: 0, end: 0.55 }
			}),
			dimension(
				'dim-disc-diameter',
				vec(C.x - jc.discRadius, C.y),
				vec(C.x + jc.discRadius, C.y),
				'3/5 H',
				0.24,
				{ timing: { start: 0.5, end: 0.9 } }
			),
			fillPath('disc', jc.disc, 'red', { layer: 2, timing: { start: 0.35, end: 1 } })
		],
		highlights: ['pt-O'],
		durationMs: 1500
	}
]);
