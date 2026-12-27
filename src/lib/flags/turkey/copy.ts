import type { FlagCopy } from '../types';

export const turkeyCopy: FlagCopy = {
	title: 'Flag of Turkey',
	subtitle: 'Türk Bayrağı Kanunu No. 2893 · Türk Bayrağı Tüzüğü',
	phases: [
		{ id: 'field', label: 'Field' },
		{ id: 'crescent', label: 'Crescent' },
		{ id: 'star', label: 'Star' },
		{ id: 'finish', label: 'Finish' }
	],
	about: {
		intro:
			'Türkiye’s national flag is defined by Turkish Flag Law No. 2893 (1983), its attached table of proportions and the Turkish Flag Regulation (1985). Every circle, horn and star point here is calculated from those provisions.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the hoist width G as one unit, the length is 3/2 G and the white hem is 1/30 G. The outer crescent circle is centred 1/30 + 1/2 G from the hoist edge with radius 1/4 G; the inner circle is shifted 1/16 G towards the fly with radius 1/5 G. The star circle has radius 1/8 G and its left point sits at the inner circle’s hoist cut plus 1/3 G. The star is a five-pointed star inscribed in that circle.'
	},
	facts: [
		'Turkish Flag Law No. 2893 was adopted on 22 September 1983 and published on 24 September 1983.',
		'The law’s table fixes the 3:2 field, the 1/30 G white hem and every circle and star dimension as fractions of the width G.',
		'The red field is named in the law without a numerical value, so its hex is approximate; the star is a five-pointed heraldic star inscribed in its circle.'
	]
};
