import type { Box, PathCommand, Vec2 } from '../geometry/primitives';

export type { Box, PathCommand, Vec2 };

/** A fill colour is a key in the flag's palette, or one of the UI tokens. */
export type UiToken = 'ink' | 'paper' | 'accent' | 'dim' | 'tint';
export type ColorToken = string;

export type PaletteSource = 'law' | 'regulation' | 'approximate';

export type PaletteEntry = {
	name: string;
	hex: string;
	source: PaletteSource;
	note?: string;
	meaning?: string;
};

export type SourceKind = 'primary' | 'government' | 'secondary';

export type FlagSource = {
	title: string;
	url: string;
	kind: SourceKind;
	note?: string;
};

export type Provenance = 'law' | 'regulation' | 'construction-sheet' | 'published';

export type Region = 'asia' | 'europe' | 'africa' | 'americas' | 'oceania';

export type FlagMeta = {
	country: string;
	officialName: string;
	adopted: string;
	ratio: { w: number; h: number };
	region: Region;
	difficulty: 1 | 2 | 3;
	provenance: Provenance;
	checked?: string;
	sources: FlagSource[];
};

export type FlagBrand = {
	primary: string;
	secondary?: string;
};

export type FlagPhase = {
	id: string;
	label: string;
};

export type FlagCopy = {
	title: string;
	subtitle: string;
	phases: FlagPhase[];
	about: {
		intro: string;
		geometryTitle?: string;
		geometryText: string;
	};
	facts?: string[];
};

export type LabelDir = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

export type Shape =
	| { kind: 'segment'; a: Vec2; b: Vec2 }
	| { kind: 'arc'; c: Vec2; r: number; from: number; to: number }
	| { kind: 'circle'; c: Vec2; r: number }
	| { kind: 'point'; at: Vec2; label: string; labelDir: LabelDir }
	| { kind: 'edge'; path: PathCommand[] }
	| {
			kind: 'fill';
			path: PathCommand[];
			/** Inner subpaths subtracted from the outer path (even-odd fill). */
			holes?: PathCommand[][];
			color: ColorToken;
			layer?: number;
	  };

export type PrimitiveRole = 'guide' | 'outline' | 'final';

export type Primitive = {
	id: string;
	shape: Shape;
	role: PrimitiveRole;
	/** Optional fraction of the step's timeline [0..1] during which this primitive appears. */
	timing?: { start: number; end: number };
};

export type StepKind = 'official' | 'explainer';

export type Measure = {
	label: string;
	value: string;
	/** Optional primitive ids this measurement refers to, used for linked hover. */
	targets?: string[];
};

export type MathItem = {
	label: string;
	formula?: string;
	value?: string;
};

export type Step = {
	id: string;
	clause: number;
	phase: string;
	kind: StepKind;
	title: string;
	explanation: string;
	officialText?: string;
	measures?: Measure[];
	maths?: MathItem[];
	adds: Primitive[];
	highlights: string[];
	focus?: Box;
	durationMs: number;
};

export type Flag = {
	id: string;
	meta: FlagMeta;
	palette: Record<string, PaletteEntry>;
	brand: FlagBrand;
	phases: FlagPhase[];
	copy: FlagCopy;
	finalizeStepId: string;
	/** Tint light fills before the finalize step; only for white areas on bare paper. */
	tintWhiteOnPaper?: boolean;
	bounds: Box;
	steps: Step[];
};

export type FlagPreviewFill = {
	path: PathCommand[];
	holes?: PathCommand[][];
	/** Palette key used by the final display item. */
	color: string;
	layer?: number;
};

export type FlagPreview = {
	bounds: Box;
	fills: FlagPreviewFill[];
};

export type FlagIndexEntry = {
	id: string;
	meta: FlagMeta;
	palette: Record<string, PaletteEntry>;
	brand: FlagBrand;
	phases: FlagPhase[];
	title: string;
	subtitle: string;
	stepCount: number;
	/** Small final-state drawing so the gallery can preview without loading the flag. */
	preview: FlagPreview;
	/** Optional card-scale simplification of the final drawing; `preview` stays exact. */
	galleryPreview?: FlagPreview;
};

export interface FlagRepository {
	listMeta(): FlagIndexEntry[];
	load(id: string): Promise<Flag | undefined>;
}
