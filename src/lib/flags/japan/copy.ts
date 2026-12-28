import type { FlagCopy } from '../types';

export const japanCopy: FlagCopy = {
	title: 'Flag of Japan',
	subtitle: 'Hinomaru · Act No. 127 of 1999',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'centre', label: 'Centre' },
		{ id: 'sun', label: 'Sun' }
	],
	about: {
		intro:
			'Japan’s national flag is the Hinomaru, defined by the Act on National Flag and Anthem of 1999. The Schedule fixes the 3:2 field and the centred disc whose diameter is 3/5 of the height.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the hoist height H = 1, the field is 3/2 H wide. The disc is centred at (3/4 H, 1/2 H) and has diameter 3/5 H, so its radius is 3/10 H. The sources give no hex values, so both screen colours are marked approximate.'
	},
	facts: [
		'The Act was promulgated on 13 August 1999.',
		'The field is 3 units wide and 2 units high; the sun disc’s diameter is 3/5 of the height.',
		'The listed sources give no numerical colour values, so both palette hex values are approximate.'
	]
};
