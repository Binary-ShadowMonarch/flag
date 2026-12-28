import type { FlagCopy } from '../types';

export const bangladeshCopy: FlagCopy = {
	title: 'Flag of Bangladesh',
	subtitle: 'People’s Republic of Bangladesh Flag Rules, 1972',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'disc', label: 'Disc' }
	],
	about: {
		intro:
			'Bangladesh’s national flag is prescribed by the Flag Rules, 1972. The two sources listed below are secondary transcriptions of those rules; the stored adoption date keeps only the month because sources differ on the day.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the height H = 1, the length is 10/6 H. The red disc has radius one-fifth of the length and its centre lies 9/20 of the length from the hoist, midway up the flag. Both screen colours are marked approximate.'
	},
	facts: [
		'The flag is a 10:6 rectangle bearing a red disc of radius one-fifth of its length.',
		'The disc’s centre is 9/20 of the length from the hoist and halfway up the height.',
		'The sources are secondary transcriptions of the 1972 Flag Rules; only January 1972 is stored because the adoption day differs between sources.',
		'Both palette colours are marked approximate because the sources give no hex values.'
	]
};
