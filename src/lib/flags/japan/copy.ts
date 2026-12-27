import type { FlagCopy } from '../types';

export const japanCopy: FlagCopy = {
	title: 'Flag of Japan',
	subtitle: 'Hinomaru · Act No. 127 of 1999',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'sun', label: 'Sun' },
		{ id: 'finish', label: 'Finish' }
	],
	about: {
		intro:
			'Japan’s national flag is defined by the Act on National Flag and Anthem of 1999. Its Schedule fixes the 3:2 field, the centred sun and the two colours; every point and length here is calculated from those words.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the hoist height H as one unit, the field is 3/2 H wide. The sun is a circle centred on the flag with diameter 3/5 H (radius 3/10 H). The Schedule names the field white and the sun red.'
	},
	facts: [
		'The Act was promulgated on 13 August 1999 and has only two articles.',
		'The flag is 3 units wide and 2 units high; the sun’s diameter is 3/5 of the height.',
		'The law names the colours white and red but gives no numerical colour values, so the red hex is approximate.'
	]
};
