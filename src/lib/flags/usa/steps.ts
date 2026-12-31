import { vec } from '../../geometry/primitives';
import { defineSteps, dimension, fillPath, point, segment } from '../step-builder';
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
		title: 'Thirteen stripes',
		explanation:
			'Draw thirteen equal horizontal stripes, top to bottom, red and white alternating. The first stripe at the top is red.',
		measures: [{ label: 'stripe height', value: 'H/13' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.1 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.08, end: 0.18 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.12, end: 0.22 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.2, end: 0.3 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.25, end: 0.35 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.32, end: 0.42 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.38, end: 0.48 } }),
			...uc.stripes.map((path, i) => {
				const stripeY = 1 - (i + 1) * uc.stripeHeight;
				return segment(`stripe-edge-${i}`, vec(0, stripeY), vec(uc.length, stripeY), {
					timing: { start: 0.42 + i * 0.03, end: 0.42 + (i + 1) * 0.03 }
				});
			}),
			...uc.stripes.map((path, i) =>
				fillPath(`fill-stripe-${i}`, path, i % 2 === 0 ? 'red' : 'white', {
					layer: i + 1,
					timing: { start: 0.42 + i * 0.03, end: 0.5 + (i + 1) * 0.03 }
				})
			),
			dimension('dim-stripe', corners.A, vec(0, uc.stripeHeight), 'H/13', -0.12, {
				timing: { start: 0.8, end: 1 }
			})
		],
		durationMs: 2000
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'union',
		title: 'The union',
		explanation: 'Draw the blue union (canton) at the hoist, seven stripes high and 0.76 H wide.',
		measures: [
			{ label: 'union width', value: '0.76 H' },
			{ label: 'union height', value: '7/13 H' }
		],
		adds: [
			point('pt-union', vec(0, 1 - uc.unionHeight), 'U', 'nw', { timing: { start: 0, end: 0.2 } }),
			segment('union-top', vec(0, 1), vec(uc.unionWidth, 1), { timing: { start: 0, end: 0.3 } }),
			segment('union-right', vec(uc.unionWidth, 1), vec(uc.unionWidth, 1 - uc.unionHeight), {
				timing: { start: 0.2, end: 0.5 }
			}),
			segment('union-bottom', vec(uc.unionWidth, 1 - uc.unionHeight), vec(0, 1 - uc.unionHeight), {
				timing: { start: 0.45, end: 0.75 }
			}),
			segment('union-left', vec(0, 1 - uc.unionHeight), vec(0, 1), {
				timing: { start: 0.7, end: 1 }
			}),
			fillPath('fill-union', uc.union, 'blue', { layer: 14, timing: { start: 0.25, end: 0.75 } })
		],
		highlights: ['fill-stripe-0'],
		durationMs: 1700
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'grid',
		title: 'The star grid',
		explanation:
			'Fifty stars sit in nine horizontal rows alternating six and five, within the union. This step marks the grid; the stars are filled in the next step.',
		measures: [{ label: 'stars', value: '50' }],
		adds: [
			...Array.from({ length: 9 }, (_, i) => {
				const y = 1 - ((i + 1) * uc.unionHeight) / 10;
				return segment(`star-row-${i}`, vec(0, y), vec(uc.unionWidth, y), {
					timing: { start: i * 0.05, end: i * 0.05 + 0.2 }
				});
			}),
			...Array.from({ length: 11 }, (_, i) => {
				const x = ((i + 1) * uc.unionWidth) / 12;
				return segment(`star-col-${i}`, vec(x, 1), vec(x, 1 - uc.unionHeight), {
					timing: { start: 0.4 + i * 0.04, end: 0.6 + i * 0.04 }
				});
			})
		],
		durationMs: 1500
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'stars',
		title: 'Fifty stars',
		explanation:
			'Fill each of the fifty white stars, one point facing up, in the nine-row grid inside the union.',
		measures: [{ label: 'stars', value: '50' }],
		adds: uc.stars.map((path, index) =>
			fillPath(`fill-star-${index + 1}`, path, 'white', {
				layer: 15 + index,
				timing: { start: index * 0.015, end: index * 0.015 + 0.1 }
			})
		),
		highlights: ['fill-union'],
		durationMs: 2500
	}
]);
