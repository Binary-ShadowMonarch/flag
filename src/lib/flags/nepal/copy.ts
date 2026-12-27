import type { FlagCopy } from '../types';

export const nepalCopy: FlagCopy = {
	title: 'Flag of Nepal',
	subtitle: 'Constructed per Schedule-1',
	phases: [
		{ id: 'shape', label: 'Shape' },
		{ id: 'moon', label: 'Moon' },
		{ id: 'sun', label: 'Sun' },
		{ id: 'border', label: 'Border' }
	],
	about: {
		intro:
			'This visualizer draws the flag of Nepal straight from the definitions in Schedule-1 of the Constitution of Nepal. Every point, arc, circle and fill is calculated from those clauses; nothing is traced from a picture.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'The flag is built on a single module: a horizontal baseline AB. Clauses 1–5 shape the double-pennant outline, 6–18 build the moon, 19–22 build the sun, and 23–24 apply the crimson field, blue border and finished state.'
	},
	facts: [
		'The flag is made of two stacked pennants rather than a rectangle.',
		'Schedule-1 defines the construction in 24 numbered clauses using only a straightedge and compass.',
		'The white moon and sun are set on a crimson field inside a blue border.'
	]
};
