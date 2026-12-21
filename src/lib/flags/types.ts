import type { Box, Vec2 } from '../geometry/primitives';

export type { Box, Vec2 };

export type ColorToken = 'crimson' | 'blue' | 'white' | 'ink' | 'paper' | 'accent' | 'dim' | 'tint';

export type LabelDir = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

export type PathCommand =
	| { op: 'M'; p: Vec2 }
	| { op: 'L'; p: Vec2 }
	| { op: 'A'; c: Vec2; r: number; from: number; to: number }
	| { op: 'Z' };

export type Shape =
	| { kind: 'segment'; a: Vec2; b: Vec2 }
	| { kind: 'arc'; c: Vec2; r: number; from: number; to: number }
	| { kind: 'circle'; c: Vec2; r: number }
	| { kind: 'point'; at: Vec2; label: string; labelDir: LabelDir }
	| { kind: 'fill'; path: PathCommand[]; color: ColorToken };

export type PrimitiveRole = 'guide' | 'outline' | 'final';

export type Primitive = {
	id: string;
	shape: Shape;
	role: PrimitiveRole;
	/** Optional fraction of the step's timeline [0..1] during which this primitive appears. */
	timing?: { start: number; end: number };
};

export type StepPhase = 'shape' | 'moon' | 'sun' | 'border';

export type Step = {
	id: string;
	clause: number;
	phase: StepPhase;
	title: string;
	explanation: string;
	officialText?: string;
	adds: Primitive[];
	highlights: string[];
	focus?: Box;
	durationMs: number;
};

export type Flag = {
	id: string;
	name: string;
	source: { title: string; url: string };
	colors: Record<string, string>;
	bounds: Box;
	steps: Step[];
};

export interface FlagRepository {
	list(): Array<{ id: string; name: string }>;
	get(id: string): Flag | undefined;
}
