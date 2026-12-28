import { vec } from '../../geometry/primitives';
import { defineSteps, dimension, fillPath, point, segment } from '../step-builder';
import {
	switzerlandConstruction as sc,
	SWITZERLAND_CROSS_V_X,
	SWITZERLAND_CROSS_V_WIDTH
} from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(sc.length, 0),
	C: vec(sc.length, sc.height),
	D: vec(0, sc.height)
};

export const switzerlandSteps = defineSteps('', [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'A square field',
		explanation:
			'Draw a square red field with side H. The Swiss flag is 1:1 — width equals height.',
		measures: [{ label: 'width : height', value: '1 : 1' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.2 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.15, end: 0.3 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.45 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.4, end: 0.55 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.7 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.65, end: 0.8 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 0.95 } }),
			dimension('dim-height', corners.A, corners.D, 'H', 0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			dimension('dim-width', corners.A, corners.B, 'H', -0.14, {
				timing: { start: 0.75, end: 1 }
			}),
			fillPath('fill-field', sc.field, 'red', { layer: 1, timing: { start: 0.2, end: 0.6 } })
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'arms',
		title: 'The arm ratio',
		explanation:
			'The cross arms are one fifth of the flag width wide and three fifths long, set back one fifth from each edge. This step sets up the guide lines; the cross is filled in the next step.',
		measures: [
			{ label: 'arm width', value: '1/5 H' },
			{ label: 'arm length', value: '3/5 H' },
			{ label: 'setback', value: '1/5 H' }
		],
		adds: [
			segment(
				'cross-v-left',
				vec(SWITZERLAND_CROSS_V_X, 0),
				vec(SWITZERLAND_CROSS_V_X, sc.height),
				{
					timing: { start: 0, end: 0.4 }
				}
			),
			segment(
				'cross-v-right',
				vec(SWITZERLAND_CROSS_V_X + SWITZERLAND_CROSS_V_WIDTH, 0),
				vec(SWITZERLAND_CROSS_V_X + SWITZERLAND_CROSS_V_WIDTH, sc.height),
				{
					timing: { start: 0, end: 0.4 }
				}
			),
			segment('cross-h-bottom', vec(0, 0.40625), vec(sc.length, 0.40625), {
				timing: { start: 0.4, end: 0.8 }
			}),
			segment('cross-h-top', vec(0, 0.59375), vec(sc.length, 0.59375), {
				timing: { start: 0.4, end: 0.8 }
			})
		],
		durationMs: 1500
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'cross',
		title: 'The white cross',
		explanation:
			'Fill the vertical and horizontal arms of the cross in white, forming the Swiss cross at the centre of the red field.',
		measures: [{ label: 'cross', value: 'white on red' }],
		adds: [
			fillPath('fill-cross-v', sc.crossV, 'white', { layer: 2, timing: { start: 0, end: 0.5 } }),
			fillPath('fill-cross-h', sc.crossH, 'white', { layer: 3, timing: { start: 0.25, end: 0.75 } })
		],
		highlights: ['fill-field'],
		durationMs: 1500
	}
]);
