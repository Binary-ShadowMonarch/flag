import type { FlagCopy } from '../types';

export const switzerlandCopy: FlagCopy = {
	title: 'Flag of Switzerland',
	subtitle: 'Coat of Arms Protection Act, SR 232.21',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'arms', label: 'Arm Ratio' },
		{ id: 'cross', label: 'Cross' }
	],
	about: {
		intro:
			'Switzerland’s national flag is a square red field with a white cross in the centre. The proportions are fixed by the Coat of Arms Protection Act (SR 232.21). The red is defined by law (Pantone 485 C); the white is approximate.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'The field is a 1:1 square. Each arm of the free cross is one sixth longer than it is wide. On a 32-unit square each arm is 6 units wide and 7 long, leaving a 6-unit margin. In unit terms (H = 1): the vertical arm spans x from 0.40625 to 0.59375 and y from 0.1875 to 0.8125; the horizontal arm spans x from 0.1875 to 0.8125 and y from 0.40625 to 0.59375. The red is fixed by law; the white is marked approximate.'
	},
	facts: [
		'The Swiss flag is square (1:1), one of only two square national flags.',
		'The cross is a “free cross”: its arms do not touch the edges of the flag.',
		'The Coat of Arms Protection Act (SR 232.21) fixes the red as Pantone 485 C, a colour defined by law.',
		'The white cross colour is not fixed by the Act and is marked approximate.'
	]
};
