import { vec } from '../../geometry/primitives';
import { circle, defineSteps, dimension, fillPath, point, segment } from '../step-builder';
import { bangladeshConstruction as bc } from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(bc.length, 0),
	C: vec(bc.length, bc.height),
	D: vec(0, bc.height)
};
const O = bc.centre;
const sourceNote = 'People’s Republic of Bangladesh Flag Rules, 1972, rule 3 (Cabinet Division)';

export const bangladeshSteps = defineSteps(sourceNote, [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'Draw the 10 : 6 field',
		explanation:
			'The Flag Rules make the flag rectangular in the proportion of length to width 10 : 6. Taking the height H as one unit, the length is 10/6 H.',
		officialText: [
			'3. Description and size of the Flag: The National Flag will be in bottle green and rectangular in size in the proportion of length to width 10 : 6.'
		],
		measures: [
			{ label: 'Height', value: 'H', targets: ['dim-height'] },
			{ label: 'Length', value: '10/6 H', targets: ['dim-length'] }
		],
		maths: [{ label: 'Length', formula: '(10/6) H', value: '1.6667 H' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.25 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.2, end: 0.35 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.5 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.45, end: 0.6 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.75 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.7, end: 0.85 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 1 } }),
			dimension('dim-length', corners.A, corners.B, '10/6 H', -0.14, {
				timing: { start: 0.7, end: 1 }
			}),
			dimension('dim-height', corners.A, corners.D, 'H', 0.14, {
				timing: { start: 0.7, end: 1 }
			})
		],
		durationMs: 1500
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'field',
		title: 'Find the circle centre',
		explanation:
			'The centre lies where the perpendicular at nine-twentieths of the length meets the horizontal line through the middle of the width. That puts O at (9/20 L, 1/2 H), or (0.75 H, 0.5 H).',
		officialText: [
			'Its centre will be placed on the intersecting point of the perpendicular drawn from the nine-twentieth part of the length of the flag and the horizontal line drawn through the middle of its width.'
		],
		measures: [
			{ label: 'From the hoist', value: '9/20 L', targets: ['dim-centre'] },
			{ label: 'From the bottom', value: '1/2 H' }
		],
		maths: [
			{ label: 'Centre x', formula: '(9/20) L', value: '0.75 H' },
			{ label: 'Centre y', formula: 'H / 2', value: '0.5 H' }
		],
		adds: [
			segment('midline', vec(0, O.y), vec(bc.length, O.y), { timing: { start: 0, end: 0.55 } }),
			segment('centre-vertical', vec(O.x, 0), vec(O.x, bc.height), {
				timing: { start: 0.25, end: 0.8 }
			}),
			point('pt-O', O, 'O', 'ne', { timing: { start: 0.65, end: 1 } }),
			dimension('dim-centre', corners.A, vec(O.x, 0), '9/20 L', 0.12, {
				timing: { start: 0.75, end: 1 }
			})
		],
		durationMs: 1600
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'field',
		title: 'Bottle-green field',
		explanation:
			'Rule 3 specifies Procion Brilliant Green H-2RS at 50 parts per 1000 for the green base. Fill the field with the approximate bottle-green hex.',
		officialText: [
			'3. ... The green base of the flag will be of Procion Brilliant Green H-2RS 50 parts per 1000.'
		],
		measures: [
			{ label: 'Green dye', value: '50 parts / 1000' },
			{ label: 'Field', value: '10/6 H × H' }
		],
		adds: [fillPath('fill-field', bc.field, 'green', { layer: 20 })],
		durationMs: 1200
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'disc',
		title: 'Draw the circle',
		explanation:
			'The red circle has radius one-fifth of the length of the flag, so with the 10/6 H length its radius is 2/3 H and its diameter is 4/3 H.',
		officialText: [
			'3. ... bearing a red circle on the body of the green. The red circle will have a radius of one-fifth of the length of the flag.'
		],
		measures: [
			{ label: 'Radius', value: '1/5 L = 2/3 H', targets: ['dim-radius', 'radius'] },
			{ label: 'Diameter', value: '2/5 L = 4/3 H' }
		],
		maths: [
			{ label: 'Radius', formula: 'L / 5', value: '0.3333 H' },
			{ label: 'Diameter', formula: '2L / 5', value: '0.6667 H' }
		],
		adds: [
			circle('circle-disc', O, bc.radius, {
				role: 'outline',
				timing: { start: 0, end: 0.75 }
			}),
			segment('radius', O, vec(O.x + bc.radius, O.y), {
				timing: { start: 0.65, end: 1 }
			}),
			dimension('dim-radius', O, vec(O.x + bc.radius, O.y), '1/5 L', -0.28, {
				timing: { start: 0.75, end: 1 }
			})
		],
		highlights: ['pt-O'],
		durationMs: 1600
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'disc',
		title: 'The red circle',
		explanation:
			'Rule 3 specifies Procion Brilliant Orange H-2RS at 60 parts per 1000 for the red circle. Fill the circle over the green field; its hex is approximate because the Rules give no numeric colour value.',
		officialText: [
			'3. ... The red circular part will be of Procion Brilliant Orange H-2RS 60 parts per 1000.'
		],
		measures: [
			{ label: 'Red dye', value: '60 parts / 1000' },
			{ label: 'Radius', value: '1/5 L', targets: ['circle-disc'] }
		],
		adds: [
			fillPath('fill-disc', bc.disc, 'red', { layer: 30 }),
			dimension(
				'dim-diameter',
				vec(O.x - bc.radius, O.y),
				vec(O.x + bc.radius, O.y),
				'2/5 L',
				0.38,
				{ timing: { start: 0.1, end: 0.8 } }
			)
		],
		highlights: ['circle-disc'],
		durationMs: 1400
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'finish',
		kind: 'explainer',
		title: 'The finished flag',
		explanation:
			'The guides fade away, leaving a bottle-green 10 : 6 field and the red circle offset towards the hoist. The Rules give dye formulations rather than numeric hex values, so both colours are approximate.',
		measures: [
			{ label: 'Ratio', value: '10 : 6' },
			{ label: 'Circle radius', value: '1/5 L' }
		],
		durationMs: 1600
	}
]);
