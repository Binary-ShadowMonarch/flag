import { vec } from '../../geometry/primitives';
import { defineSteps, fillPath, point, segment, outlineEdge, tick } from '../step-builder';
import {
	switzerlandConstruction as sc,
	SWITZERLAND_CROSS_H_HEIGHT,
	SWITZERLAND_CROSS_H_WIDTH,
	SWITZERLAND_CROSS_H_X,
	SWITZERLAND_CROSS_H_Y,
	SWITZERLAND_CROSS_V_HEIGHT,
	SWITZERLAND_CROSS_V_WIDTH,
	SWITZERLAND_CROSS_V_X,
	SWITZERLAND_CROSS_V_Y,
	SWITZERLAND_GRID_UNITS
} from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(sc.length, 0),
	C: vec(sc.length, sc.height),
	D: vec(0, sc.height)
};

const crossVertices = [
	vec(SWITZERLAND_CROSS_V_X, SWITZERLAND_CROSS_V_Y),
	vec(SWITZERLAND_CROSS_V_X + SWITZERLAND_CROSS_V_WIDTH, SWITZERLAND_CROSS_V_Y),
	vec(SWITZERLAND_CROSS_V_X + SWITZERLAND_CROSS_V_WIDTH, SWITZERLAND_CROSS_H_Y),
	vec(SWITZERLAND_CROSS_H_X + SWITZERLAND_CROSS_H_WIDTH, SWITZERLAND_CROSS_H_Y),
	vec(
		SWITZERLAND_CROSS_H_X + SWITZERLAND_CROSS_H_WIDTH,
		SWITZERLAND_CROSS_H_Y + SWITZERLAND_CROSS_H_HEIGHT
	),
	vec(
		SWITZERLAND_CROSS_V_X + SWITZERLAND_CROSS_V_WIDTH,
		SWITZERLAND_CROSS_H_Y + SWITZERLAND_CROSS_H_HEIGHT
	),
	vec(
		SWITZERLAND_CROSS_V_X + SWITZERLAND_CROSS_V_WIDTH,
		SWITZERLAND_CROSS_V_Y + SWITZERLAND_CROSS_V_HEIGHT
	),
	vec(SWITZERLAND_CROSS_V_X, SWITZERLAND_CROSS_V_Y + SWITZERLAND_CROSS_V_HEIGHT),
	vec(SWITZERLAND_CROSS_V_X, SWITZERLAND_CROSS_H_Y + SWITZERLAND_CROSS_H_HEIGHT),
	vec(SWITZERLAND_CROSS_H_X, SWITZERLAND_CROSS_H_Y + SWITZERLAND_CROSS_H_HEIGHT),
	vec(SWITZERLAND_CROSS_H_X, SWITZERLAND_CROSS_H_Y),
	vec(SWITZERLAND_CROSS_V_X, SWITZERLAND_CROSS_H_Y)
];

const gridTicks = Array.from({ length: SWITZERLAND_GRID_UNITS - 1 }, (_, index) => {
	const unit = index + 1;
	const major = [6, 13, 19, 26].includes(unit);
	const half = major ? 0.02 : 0.011;
	const offset = unit / SWITZERLAND_GRID_UNITS;
	return [
		tick(`tick-top-${unit}`, vec(offset, sc.height), 'vertical', half),
		tick(`tick-left-${unit}`, vec(0, offset), 'horizontal', half)
	];
}).flat();

export const switzerlandSteps = defineSteps('', [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'The square',
		explanation: 'Draw a square field with side H. The Swiss flag is 1:1 — width equals height.',
		measures: [{ label: 'width : height', value: '1 : 1' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.2 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.15, end: 0.3 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.45 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.4, end: 0.55 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.7 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.65, end: 0.8 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 0.9 } }),
			outlineEdge('outline-edge', sc.field, { timing: { start: 0.95, end: 1 } })
		],
		durationMs: 1600
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'arms',
		kind: 'explainer',
		title: 'The 32-unit ticks',
		explanation:
			'Mark 32 equal units along the top and hoist edges. The key grid positions are 6, 13, 19 and 26.',
		measures: [
			{ label: 'grid', value: '32 × 32' },
			{ label: 'margin', value: '6 units' }
		],
		adds: gridTicks,
		durationMs: 1500
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'arms',
		kind: 'explainer',
		title: 'The cross outline',
		explanation:
			'Each arm is one sixth longer than it is wide: 6 by 7 units on the 32-unit square, with a 6-unit margin. Join those points to outline the free cross.',
		measures: [
			{ label: 'arm width', value: '3/16 H' },
			{ label: 'arm length', value: '7/32 H' },
			{ label: 'setback', value: '3/16 H' }
		],
		adds: crossVertices.map((from, index) =>
			segment(`cross-outline-${index}`, from, crossVertices[(index + 1) % crossVertices.length], {
				timing: { start: index / crossVertices.length, end: (index + 1) / crossVertices.length }
			})
		),
		durationMs: 1700
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'cross',
		kind: 'explainer',
		title: 'The red field',
		explanation: 'With the cross outline fixed, fill the square field red.',
		measures: [{ label: 'field', value: 'red' }],
		adds: [fillPath('fill-field', sc.field, 'red', { layer: 1, timing: { start: 0, end: 1 } })],
		highlights: ['cross-outline-0'],
		durationMs: 1300
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'cross',
		kind: 'explainer',
		title: 'The white cross',
		explanation:
			'Fill the vertical and horizontal arms of the outlined cross in white, forming the Swiss cross at the centre of the red field.',
		measures: [{ label: 'cross', value: 'white on red' }],
		adds: [
			fillPath('fill-cross-v', sc.crossV, 'white', { layer: 2, timing: { start: 0, end: 0.6 } }),
			fillPath('fill-cross-h', sc.crossH, 'white', { layer: 3, timing: { start: 0.4, end: 1 } })
		],
		highlights: ['fill-field'],
		durationMs: 1500
	}
]);
