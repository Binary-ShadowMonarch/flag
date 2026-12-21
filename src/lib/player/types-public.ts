import type { PrimitiveRole, Shape } from '../flags/types';

export type Emphasis = 'current' | 'highlight' | 'normal' | 'dim';

export type DisplayItem = {
	id: string;
	shape: Shape;
	role: PrimitiveRole;
	/** 1 = fully drawn/revealed, 0 = not yet. Segments/arcs draw on; points scale; fills fade. */
	progress: number;
	opacity: number;
	emphasis: Emphasis;
	/** White final fills are tinted crimson until the border step. */
	tinted: boolean;
	labelOpacity: number;
	clause: number;
};
