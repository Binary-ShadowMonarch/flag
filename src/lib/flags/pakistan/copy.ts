import type { FlagCopy } from '../types';

export const pakistanCopy: FlagCopy = {
	title: 'Flag of Pakistan',
	subtitle: 'Constituent Assembly Resolution, 11 August 1947',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'crescent', label: 'Crescent' },
		{ id: 'star', label: 'Star' },
		{ id: 'finish', label: 'Finish' }
	],
	about: {
		intro:
			'Pakistan’s national flag was defined by the resolution moved by Liaquat Ali Khan and passed by the Constituent Assembly on 11 August 1947. Every point, arc and star point here is calculated from the construction written into that resolution.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the flag height H as one unit, the length is 3/2 H and the white hoist bar is one-quarter of the length (3/8 H), leaving a green portion of 9/8 H. The outer crescent arc has radius 3/10 H at the green portion’s centre A; the inner arc has radius 1/4 H at B, 13/20 H from the top-right corner of the green portion along its diagonal. The star circle has radius 1/10 H, with its tip on the diagonal where the larger arc meets it, and the star is a regular five-pointed heraldic star.'
	},
	facts: [
		'The flag was adopted by the Constituent Assembly of Pakistan on 11 August 1947.',
		'The resolution places the crescent and star on the diagonal of the green portion and fixes the crescent circles and star circle by fractions of the flag width.',
		'The white bar occupies one-quarter of the flag at the mast and the green portion the remaining three-quarters.',
		'The Resolution names dark green and white without numerical values, so the dark green hex is approximate.'
	]
};
