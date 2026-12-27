import type { FlagCopy } from '../types';

export const bangladeshCopy: FlagCopy = {
	title: 'Flag of Bangladesh',
	subtitle: 'People’s Republic of Bangladesh Flag Rules, 1972',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'disc', label: 'Disc' },
		{ id: 'finish', label: 'Finish' }
	],
	about: {
		intro:
			'Bangladesh’s national flag is defined by rule 3 of the People’s Republic of Bangladesh Flag Rules, 1972. The rules give the 10:6 rectangle, the offset red circle and the two dye formulations; every point and length here is calculated from those words.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the height H as one unit, the length is 10/6 H. The circle has radius 1/5 of the length and its centre sits on the vertical through 9/20 of the length, level with the middle of the height. The Rules name dye formulations rather than hex values, so both palette entries are marked approximate.'
	},
	facts: [
		'The Flag Rules were issued in 1972 under the Bangladesh National Anthem, Flag and Emblem Order, 1972.',
		'The rectangle is in the proportion of length to width 10 : 6.',
		'The circle has radius one-fifth of the length, centred at nine-twentieths of the length on the horizontal midline.',
		'The Rules specify Procion dye formulations, not numeric RGB or hex colours, so the hex values are approximate.'
	]
};
