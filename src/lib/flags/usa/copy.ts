import type { FlagCopy } from '../types';

export const usaCopy: FlagCopy = {
	title: 'Flag of the United States',
	subtitle: 'Executive Order 10834 · Stars and Stripes',
	phases: [
		{ id: 'stripes', label: 'Stripes' },
		{ id: 'union', label: 'Union' },
		{ id: 'grid', label: 'Star Grid' },
		{ id: 'stars', label: 'Stars' }
	],
	about: {
		intro:
			'The flag of the United States has thirteen horizontal stripes — seven red and six white — and a blue union bearing fifty white stars. The proportions are fixed by Executive Order 10834 (1959), effective 4 July 1960. All screen colours are marked approximate because the order gives no hex values.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the hoist height H as one unit, the field is 1.9 H wide. Thirteen equal stripes run top to bottom, red then white alternating, each H/13 high. The union is a blue rectangle 0.76 H wide and 7/13 H high at the canton. Fifty white stars sit in nine horizontal rows alternating six and five, with one point of each star facing up. All numbers are taken from the Executive Order 10834 proportions table as transcribed in the sources; both the red and blue hex values are approximate.'
	},
	facts: [
		'The 50-star flag became official on 4 July 1960 after Hawaii became a state.',
		'The 13 stripes represent the original thirteen colonies; the 50 stars represent the 50 states.',
		'The union (canton) occupies the upper left quarter next to the hoist and is seven stripes high.',
		'All colours are marked approximate because Executive Order 10834 gives no numerical colour values.'
	]
};
