import type { FlagCopy } from '../types';

export const indiaCopy: FlagCopy = {
	title: 'Flag of India',
	subtitle: 'Tiranga · Flag Code of India',
	phases: [
		{ id: 'bands', label: 'Bands' },
		{ id: 'wheel', label: 'Wheel' },
		{ id: 'spokes', label: 'Spokes' }
	],
	about: {
		intro:
			'India’s national flag, the Tiranga, was adopted by the Constituent Assembly on 22 July 1947. It has three equal horizontal bands — saffron, white and green — with the navy Ashoka Chakra at the centre. All values here come from the Flag Code of India sizes table and widely published proportions.',
		geometryTitle: 'How it is drawn',
		geometryText:
			'With the hoist height H as one unit, the field is 3/2 H wide. The three bands each have height H/3: saffron at the top, white in the middle, green at the bottom. The Ashoka Chakra is centred at (3/4 H, 1/2 H). Its rim runs between radii 0.154167 H and 0.135667 H, its hub has radius 0.026208 H, and 24 spokes radiate 15° apart. All screen colours are marked approximate because the sources give no hex values.'
	},
	facts: [
		'The flag was adopted on 22 July 1947, shortly before independence on 15 August 1947.',
		'The three bands are equal in height; saffron stands for courage and sacrifice, white for peace and truth, green for faith and fertility.',
		'The Ashoka Chakra has 24 spokes representing the 24 hours of the day and the endless wheel of law (dharma).',
		'The rim thickness, hub size and spoke shape are illustrative; the exact chakra drawing is in IS 1, which was not checked.'
	]
};
