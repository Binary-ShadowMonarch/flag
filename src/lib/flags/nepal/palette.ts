export const NEPAL_COLORS = {
	crimson: '#DC143C',
	blue: '#003893',
	white: '#FFFFFF'
} as const;

export type NepalColorToken = keyof typeof NEPAL_COLORS;
