import {
	boundsOfPoints,
	circleCircleIntersections,
	samplePath,
	vec,
	type Box,
	type Vec2
} from '../../geometry/primitives';
import { circlePath, polygonPath, rectPath, starPolygon } from '../../geometry/shapes';
import type { PathCommand } from '../types';

export type TurkeyConstruction = {
	height: number;
	length: number;
	hem: number;
	outer: { c: Vec2; r: number };
	inner: { c: Vec2; r: number };
	horns: Vec2[];
	hornLineX: number;
	starCircle: { c: Vec2; r: number };
	starPoints: Vec2[];
	starInnerRatio: number;
	field: PathCommand[];
	hemPath: PathCommand[];
	outerPath: PathCommand[];
	innerPath: PathCommand[];
	starPath: PathCommand[];
	bounds: Box;
};

/** Hoist width G = 1, origin bottom-left, y up. */
export const TURKEY_HEIGHT = 1;
export const TURKEY_LENGTH = TURKEY_HEIGHT * (3 / 2);
export const TURKEY_HEM = TURKEY_HEIGHT / 30;
export const TURKEY_OUTER_RADIUS = TURKEY_HEIGHT / 4;
export const TURKEY_INNER_RADIUS = TURKEY_HEIGHT / 5;
export const TURKEY_OUTER_CENTRE_X = TURKEY_HEM + TURKEY_HEIGHT / 2;
export const TURKEY_INNER_CENTRE_X = TURKEY_OUTER_CENTRE_X + TURKEY_HEIGHT / 16;
export const TURKEY_STAR_RADIUS = TURKEY_HEIGHT / 8;
export const TURKEY_STAR_GAP = TURKEY_HEIGHT / 3;
export const TURKEY_STAR_INNER_RATIO = (3 - Math.sqrt(5)) / 2;

export const buildTurkeyConstruction = (): TurkeyConstruction => {
	const height = TURKEY_HEIGHT;
	const length = TURKEY_LENGTH;
	const hem = TURKEY_HEM;
	const outer = { c: vec(TURKEY_OUTER_CENTRE_X, height / 2), r: TURKEY_OUTER_RADIUS };
	const inner = { c: vec(TURKEY_INNER_CENTRE_X, height / 2), r: TURKEY_INNER_RADIUS };
	const horns = circleCircleIntersections(outer.c, outer.r, inner.c, inner.r);
	const hornLineX = horns[0]?.x ?? inner.c.x;
	const starLeftX = inner.c.x - inner.r + TURKEY_STAR_GAP;
	const starCircle = { c: vec(starLeftX + TURKEY_STAR_RADIUS, height / 2), r: TURKEY_STAR_RADIUS };
	const starPoints = starPolygon(
		starCircle.c,
		starCircle.r,
		starCircle.r * TURKEY_STAR_INNER_RATIO,
		5,
		Math.PI
	);
	const field = rectPath(0, 0, length, height);
	const hemPath = rectPath(0, 0, hem, height);
	const outerPath = circlePath(outer.c, outer.r);
	const innerPath = circlePath(inner.c, inner.r);
	const starPath = polygonPath(starPoints);
	const bounds = boundsOfPoints(samplePath(field));

	return {
		height,
		length,
		hem,
		outer,
		inner,
		horns,
		hornLineX,
		starCircle,
		starPoints,
		starInnerRatio: TURKEY_STAR_INNER_RATIO,
		field,
		hemPath,
		outerPath,
		innerPath,
		starPath,
		bounds
	};
};

export const turkeyConstruction = buildTurkeyConstruction();
