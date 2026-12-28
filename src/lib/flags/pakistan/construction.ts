import {
	boundsOfPoints,
	circleCircleIntersections,
	sampleArc,
	samplePath,
	vec,
	type Box,
	type Vec2
} from '../../geometry/primitives';
import { polygonPath, rectPath, starPolygon } from '../../geometry/shapes';
import type { PathCommand } from '../types';

export type ArcAngles = { from: number; to: number };

export type PakistanConstruction = {
	height: number;
	length: number;
	whiteWidth: number;
	greenWidth: number;
	green: Box;
	A: Vec2;
	B: Vec2;
	diagonal: { from: Vec2; to: Vec2; length: number; towardTopRight: Vec2 };
	outer: { c: Vec2; r: number; arc: ArcAngles };
	inner: { c: Vec2; r: number; arc: ArcAngles };
	horns: Vec2[];
	starCircle: { c: Vec2; r: number };
	starTip: Vec2;
	starPoints: Vec2[];
	starInnerRatio: number;
	whiteField: PathCommand[];
	greenField: PathCommand[];
	crescentPath: PathCommand[];
	starPath: PathCommand[];
	bounds: Box;
};

export const PAKISTAN_HEIGHT = 1;
export const PAKISTAN_LENGTH = PAKISTAN_HEIGHT * (3 / 2);
export const PAKISTAN_WHITE_WIDTH = PAKISTAN_LENGTH / 4;
export const PAKISTAN_GREEN_WIDTH = PAKISTAN_LENGTH - PAKISTAN_WHITE_WIDTH;
export const PAKISTAN_OUTER_RADIUS = PAKISTAN_HEIGHT * (3 / 10);
export const PAKISTAN_INNER_RADIUS = PAKISTAN_HEIGHT * (11 / 40);
export const PAKISTAN_STAR_RADIUS = PAKISTAN_HEIGHT / 10;
export const PAKISTAN_STAR_INNER_RATIO = (3 - Math.sqrt(5)) / 2;

const norm = (angle: number) => ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

const arcAngles = (center: Vec2, p1: Vec2, p2: Vec2, through: Vec2): ArcAngles => {
	const a1 = Math.atan2(p1.y - center.y, p1.x - center.x);
	const a2 = Math.atan2(p2.y - center.y, p2.x - center.x);
	const ad = Math.atan2(through.y - center.y, through.x - center.x);
	const ccw = norm(a2 - a1);
	const rel = norm(ad - a1);
	const sweep = rel <= ccw ? ccw : -(Math.PI * 2 - ccw);
	return { from: a1, to: a1 + sweep };
};

export const buildPakistanConstruction = (): PakistanConstruction => {
	const height = PAKISTAN_HEIGHT;
	const length = PAKISTAN_LENGTH;
	const whiteWidth = PAKISTAN_WHITE_WIDTH;
	const greenWidth = PAKISTAN_GREEN_WIDTH;
	const green: Box = {
		minX: whiteWidth,
		minY: 0,
		maxX: length,
		maxY: height
	};

	const topRight = vec(length, height);
	const bottomLeft = vec(whiteWidth, 0);
	const diagonalVector = {
		x: bottomLeft.x - topRight.x,
		y: bottomLeft.y - topRight.y
	};
	const diagonalLength = Math.hypot(diagonalVector.x, diagonalVector.y);
	const towardBottomLeft = {
		x: diagonalVector.x / diagonalLength,
		y: diagonalVector.y / diagonalLength
	};
	const towardTopRight = { x: -towardBottomLeft.x, y: -towardBottomLeft.y };

	const A = vec((green.minX + green.maxX) / 2, height / 2);
	const B = vec(topRight.x + towardBottomLeft.x * 0.65, topRight.y + towardBottomLeft.y * 0.65);

	const outerR = PAKISTAN_OUTER_RADIUS;
	const innerR = PAKISTAN_INNER_RADIUS;
	const horns = circleCircleIntersections(A, outerR, B, innerR);
	const awayFromB = vec(2 * A.x - B.x, 2 * A.y - B.y);
	const outerArc = arcAngles(A, horns[0], horns[1], awayFromB);
	const innerArc = arcAngles(B, horns[0], horns[1], A);

	const outerPoints = sampleArc(A, outerR, outerArc.from, outerArc.to, 72);
	const innerPoints = sampleArc(B, innerR, innerArc.from, innerArc.to, 72);
	const crescent = [...outerPoints, ...innerPoints.reverse()];

	const starTip = vec(A.x + outerR * towardTopRight.x, A.y + outerR * towardTopRight.y);
	const starCenter = vec(
		starTip.x - PAKISTAN_STAR_RADIUS * towardTopRight.x,
		starTip.y - PAKISTAN_STAR_RADIUS * towardTopRight.y
	);
	const starAngle = Math.atan2(towardTopRight.y, towardTopRight.x);
	const starPoints = starPolygon(
		starCenter,
		PAKISTAN_STAR_RADIUS,
		PAKISTAN_STAR_RADIUS * PAKISTAN_STAR_INNER_RATIO,
		5,
		starAngle
	);

	const whiteField = rectPath(0, 0, length, height);
	const greenField = rectPath(green.minX, 0, greenWidth, height);
	const crescentPath = polygonPath(crescent);
	const starPath = polygonPath(starPoints);
	const bounds = boundsOfPoints(samplePath(whiteField));

	return {
		height,
		length,
		whiteWidth,
		greenWidth,
		green,
		A,
		B,
		diagonal: {
			from: topRight,
			to: bottomLeft,
			length: diagonalLength,
			towardTopRight
		},
		outer: { c: A, r: outerR, arc: outerArc },
		inner: { c: B, r: innerR, arc: innerArc },
		horns,
		starCircle: { c: starCenter, r: PAKISTAN_STAR_RADIUS },
		starTip,
		starPoints,
		starInnerRatio: PAKISTAN_STAR_INNER_RATIO,
		whiteField,
		greenField,
		crescentPath,
		starPath,
		bounds
	};
};

export const pakistanConstruction = buildPakistanConstruction();
