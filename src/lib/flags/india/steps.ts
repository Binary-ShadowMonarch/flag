import { vec } from '../../geometry/primitives';
import {
	circle,
	defineSteps,
	fillPath,
	fillRing,
	point,
	segment,
	outlineEdge
} from '../step-builder';
import { indiaConstruction as ic } from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(ic.length, 0),
	C: vec(ic.length, ic.height),
	D: vec(0, ic.height)
};

export const indiaSteps = defineSteps('', [
	{
		id: 'step-1',
		clause: 1,
		phase: 'bands',
		title: 'The 3 : 2 outline',
		explanation: 'Draw the outline of the 3:2 field.',
		measures: [{ label: 'width : height', value: '3 : 2' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.2 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.15, end: 0.3 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.45 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.4, end: 0.55 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.7 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.65, end: 0.8 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 0.95 } }),
			outlineEdge('outline-edge', ic.field, { timing: { start: 0.95, end: 1 } })
		],
		durationMs: 1600
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'bands',
		kind: 'explainer',
		title: 'Divide the height into thirds',
		explanation:
			'Mark the height at H/3 and 2H/3 from the bottom, then draw the two horizontal division lines.',
		measures: [{ label: 'band height', value: 'H/3' }],
		adds: [
			segment('band-green', vec(0, ic.band), vec(ic.length, ic.band), {
				timing: { start: 0, end: 0.6 }
			}),
			segment('band-white', vec(0, 2 * ic.band), vec(ic.length, 2 * ic.band), {
				timing: { start: 0.4, end: 1 }
			})
		],
		durationMs: 1500
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'bands',
		kind: 'explainer',
		title: 'The three bands',
		explanation:
			'Fill the three equal bands: green at the bottom, white in the middle and saffron at the top.',
		measures: [{ label: 'band height', value: 'H/3' }],
		adds: [
			fillPath('fill-green', ic.green, 'green', { layer: 1, timing: { start: 0, end: 0.4 } }),
			fillPath('fill-white', ic.white, 'white', { layer: 2, timing: { start: 0.3, end: 0.7 } }),
			fillPath('fill-saffron', ic.saffron, 'saffron', {
				layer: 3,
				timing: { start: 0.6, end: 1 }
			})
		],
		highlights: ['band-green', 'band-white'],
		durationMs: 1700
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'wheel',
		kind: 'explainer',
		title: 'The wheel circle',
		explanation:
			'At the centre of the white band mark O, draw the outer and inner rim circles, then fill the rim annulus navy.',
		measures: [
			{ label: 'centre', value: '(3/4 H, 1/2 H)' },
			{ label: 'rim radii', value: '0.154167 H · 0.135667 H' }
		],
		adds: [
			point('pt-centre', ic.centre, 'O', 'ne', { timing: { start: 0, end: 0.2 } }),
			circle('rim-outline', ic.centre, ic.rimOuter, {
				role: 'outline',
				timing: { start: 0.1, end: 0.55 }
			}),
			circle('rim-inner', ic.centre, ic.rimInner, {
				role: 'outline',
				timing: { start: 0.2, end: 0.65 }
			}),
			fillRing('fill-rim', ic.centre, ic.rimOuter, ic.rimInner, 'navy', {
				layer: 4,
				timing: { start: 0.6, end: 1 }
			})
		],
		highlights: ['band-white'],
		durationMs: 1800
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'spokes',
		kind: 'explainer',
		title: 'Twenty-four spokes, one at a time',
		explanation:
			'Draw 24 navy spokes radiating from the hub to the inner rim, each 15° apart, starting at the top. Each spoke appears in turn.',
		measures: [{ label: 'spokes', value: '24' }],
		adds: ic.spokes.map((path, index) =>
			fillPath(`fill-spoke-${index}`, path, 'navy', {
				layer: 6,
				timing: { start: index / ic.spokeCount, end: (index + 1) / ic.spokeCount }
			})
		),
		highlights: ['fill-rim', 'pt-centre'],
		durationMs: 2400
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'spokes',
		kind: 'explainer',
		title: 'The hub',
		explanation: 'Draw the hub circle at the centre and fill it navy.',
		measures: [{ label: 'hub radius', value: '0.026208 H' }],
		adds: [
			circle('hub-outline', ic.centre, ic.hubRadius, {
				role: 'outline',
				timing: { start: 0, end: 0.55 }
			}),
			fillPath('fill-hub', ic.hub, 'navy', { layer: 5, timing: { start: 0.45, end: 1 } })
		],
		highlights: ['fill-rim', 'fill-spoke-0'],
		durationMs: 1400
	}
]);
