import { vec } from '../../geometry/primitives';
import { defineSteps, fillPath, point, segment, outlineEdge } from '../step-builder';
import { usaConstruction as uc } from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(uc.length, 0),
	C: vec(uc.length, uc.height),
	D: vec(0, uc.height)
};

export const usaSteps = defineSteps('', [
	{
		id: 'step-1',
		clause: 1,
		phase: 'stripes',
		title: 'The 19 : 10 outline',
		explanation: 'Draw the outline of the flag field, 19 units long and 10 units high.',
		measures: [{ label: 'length : height', value: '19 : 10' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.2 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.15, end: 0.3 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.45 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.4, end: 0.55 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.7 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.65, end: 0.8 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 0.9 } }),
			outlineEdge('outline-edge', uc.field, { timing: { start: 0.9, end: 1 } })
		],
		durationMs: 1600
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'stripes',
		kind: 'explainer',
		title: 'The stripe lines',
		explanation:
			'Divide the height into thirteen equal stripes of H/13 and draw the twelve interior horizontal lines.',
		measures: [{ label: 'stripe height', value: 'H/13' }],
		adds: Array.from({ length: uc.stripes.length - 1 }, (_, index) => {
			const stripeY = 1 - (index + 1) * uc.stripeHeight;
			return segment(`stripe-line-${index}`, vec(0, stripeY), vec(uc.length, stripeY), {
				timing: { start: index / 12, end: (index + 1) / 12 }
			});
		}),
		durationMs: 1700
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'stripes',
		kind: 'explainer',
		title: 'Thirteen stripes',
		explanation:
			'Fill the thirteen stripes top to bottom, alternating red and white, with the top stripe red.',
		measures: [{ label: 'stripe height', value: 'H/13' }],
		adds: uc.stripes.map((path, index) =>
			fillPath(`fill-stripe-${index}`, path, index % 2 === 0 ? 'red' : 'white', {
				layer: index + 1,
				timing: { start: index / 13, end: (index + 1) / 13 }
			})
		),
		highlights: ['stripe-line-0'],
		durationMs: 2000
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'union',
		kind: 'explainer',
		title: 'The union',
		explanation:
			'Draw the blue union at the hoist, seven stripes high and 0.76 H wide, and fill it once its outline is drawn.',
		measures: [
			{ label: 'union width', value: '0.76 H' },
			{ label: 'union height', value: '7/13 H' }
		],
		adds: [
			point('pt-union', vec(0, 1 - uc.unionHeight), 'U', 'nw', { timing: { start: 0, end: 0.15 } }),
			segment('union-top', vec(0, 1), vec(uc.unionWidth, 1), { timing: { start: 0, end: 0.25 } }),
			segment('union-right', vec(uc.unionWidth, 1), vec(uc.unionWidth, 1 - uc.unionHeight), {
				timing: { start: 0.15, end: 0.4 }
			}),
			segment('union-bottom', vec(uc.unionWidth, 1 - uc.unionHeight), vec(0, 1 - uc.unionHeight), {
				timing: { start: 0.3, end: 0.55 }
			}),
			segment('union-left', vec(0, 1 - uc.unionHeight), vec(0, 1), {
				timing: { start: 0.45, end: 0.7 }
			}),
			fillPath('fill-union', uc.union, 'blue', {
				layer: 14,
				timing: { start: 0.65, end: 1 }
			})
		],
		highlights: ['fill-stripe-0'],
		durationMs: 1700
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'grid',
		kind: 'explainer',
		title: 'The star grid',
		explanation:
			'Fifty stars sit in nine horizontal rows alternating six and five, within the union. Mark the rows and columns of the grid.',
		measures: [{ label: 'stars', value: '50' }],
		adds: [
			...Array.from({ length: 9 }, (_, index) => {
				const y = 1 - ((index + 1) * uc.unionHeight) / 10;
				return segment(`star-row-${index}`, vec(0, y), vec(uc.unionWidth, y), {
					timing: { start: index * 0.08, end: index * 0.08 + 0.25 }
				});
			}),
			...Array.from({ length: 11 }, (_, index) => {
				const x = ((index + 1) * uc.unionWidth) / 12;
				return segment(`star-col-${index}`, vec(x, 1), vec(x, 1 - uc.unionHeight), {
					timing: { start: 0.35 + index * 0.05, end: 0.45 + index * 0.05 }
				});
			})
		],
		highlights: ['fill-union'],
		durationMs: 1600
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'stars',
		kind: 'explainer',
		title: 'Fifty stars',
		explanation:
			'Fill each of the fifty white stars, one point facing up, in the nine-row grid inside the union.',
		measures: [{ label: 'stars', value: '50' }],
		adds: uc.stars.map((path, index) =>
			fillPath(`fill-star-${index + 1}`, path, 'white', {
				layer: 15 + index,
				timing: { start: index / uc.stars.length, end: (index + 1) / uc.stars.length }
			})
		),
		highlights: ['fill-union'],
		durationMs: 2600
	}
]);
