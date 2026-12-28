import { vec } from '../../geometry/primitives';
import {
	circle,
	defineSteps,
	dimension,
	fillPath,
	fillRing,
	point,
	segment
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
		title: 'Three equal bands',
		explanation:
			'Divide the 3:2 field into three equal horizontal bands: saffron at the top, white in the middle, green at the bottom.',
		measures: [{ label: 'band height', value: 'H/3' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.2 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.15, end: 0.3 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.45 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.4, end: 0.55 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.7 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.65, end: 0.8 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 0.95 } }),
			segment('band-green', vec(0, ic.band), vec(ic.length, ic.band), {
				timing: { start: 0.3, end: 0.5 }
			}),
			segment('band-white', vec(0, 2 * ic.band), vec(ic.length, 2 * ic.band), {
				timing: { start: 0.45, end: 0.65 }
			}),
			dimension('dim-band', corners.A, vec(0, ic.band), 'H/3', -0.12, {
				timing: { start: 0.7, end: 1 }
			}),
			fillPath('fill-green', ic.green, 'green', { layer: 1, timing: { start: 0.2, end: 0.6 } }),
			fillPath('fill-white', ic.white, 'white', { layer: 2, timing: { start: 0.3, end: 0.7 } }),
			fillPath('fill-saffron', ic.saffron, 'saffron', {
				layer: 3,
				timing: { start: 0.4, end: 0.8 }
			})
		],
		durationMs: 1700
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'wheel',
		title: 'The Ashoka Chakra wheel',
		explanation:
			'At the centre of the white band place the navy wheel: a rim (annulus) and a hub, with spokes to follow.',
		measures: [{ label: 'centre', value: '(3/4 H, 1/2 H)' }],
		adds: [
			point('pt-centre', ic.centre, 'O', 'ne', { timing: { start: 0, end: 0.25 } }),
			circle('rim-outline', ic.centre, ic.rimOuter, {
				role: 'outline',
				timing: { start: 0.1, end: 0.5 }
			}),
			circle('rim-inner', ic.centre, ic.rimInner, {
				role: 'outline',
				timing: { start: 0.2, end: 0.6 }
			}),
			circle('hub-outline', ic.centre, ic.hubRadius, {
				role: 'outline',
				timing: { start: 0.4, end: 0.8 }
			}),
			fillRing('fill-rim', ic.centre, ic.rimOuter, ic.rimInner, 'navy', {
				layer: 4,
				timing: { start: 0.3, end: 0.7 }
			}),
			fillPath('fill-hub', ic.hub, 'navy', { layer: 5, timing: { start: 0.5, end: 0.9 } })
		],
		highlights: ['fill-saffron', 'fill-white', 'fill-green'],
		durationMs: 1700
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'spokes',
		title: 'Twenty-four spokes',
		explanation:
			'Add 24 navy spokes radiating from the hub to the inner rim, each 15° apart, starting at the top.',
		measures: [{ label: 'spokes', value: '24' }],
		adds: ic.spokes.map((path, index) =>
			fillPath(`fill-spoke-${index}`, path, 'navy', {
				layer: 6,
				timing: { start: index * 0.02, end: index * 0.02 + 0.15 }
			})
		),
		highlights: ['fill-rim', 'fill-hub'],
		durationMs: 2000
	}
]);
