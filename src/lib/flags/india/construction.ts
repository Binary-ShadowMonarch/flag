import {
	boundsOfPoints,
	polar,
	samplePath,
	vec,
	type Box,
	type Vec2
} from '../../geometry/primitives';
import { circlePath, polygonPath, rectPath } from '../../geometry/shapes';
import type { PathCommand } from '../types';

const TAU = Math.PI * 2;

export type IndiaConstruction = {
	height: number;
	length: number;
	band: number;
	centre: Vec2;
	rimOuter: number;
	rimInner: number;
	hubRadius: number;
	spokeCount: number;
	field: PathCommand[];
	saffron: PathCommand[];
	white: PathCommand[];
	green: PathCommand[];
	hub: PathCommand[];
	spokes: PathCommand[][];
	bounds: Box;
};

export const INDIA_HEIGHT = 1;
export const INDIA_LENGTH = INDIA_HEIGHT * (3 / 2);
export const INDIA_BAND = INDIA_HEIGHT / 3;
export const INDIA_RIM_OUTER = 0.154167;
export const INDIA_RIM_INNER = 0.135667;
export const INDIA_HUB_RADIUS = 0.026208;
export const INDIA_SPOKE_COUNT = 24;
export const INDIA_SPOKE_HALF_ANGLE = (14 * Math.PI) / 180;
export const INDIA_SPOKE_MID_RADIUS = 0.0847925;

export const buildIndiaConstruction = (): IndiaConstruction => {
	const height = INDIA_HEIGHT;
	const length = INDIA_LENGTH;
	const band = INDIA_BAND;
	const centre = vec(length / 2, height / 2);

	const green = rectPath(0, 0, length, band);
	const white = rectPath(0, band, length, band);
	const saffron = rectPath(0, 2 * band, length, band);
	const hub = circlePath(centre, INDIA_HUB_RADIUS);

	const spokes: PathCommand[][] = [];
	for (let i = 0; i < INDIA_SPOKE_COUNT; i++) {
		const theta = Math.PI / 2 + (i * TAU) / INDIA_SPOKE_COUNT;
		const half = INDIA_SPOKE_HALF_ANGLE;
		const p1 = polar(centre, INDIA_HUB_RADIUS, theta - half);
		const p2 = polar(centre, INDIA_SPOKE_MID_RADIUS, theta);
		const p3 = polar(centre, INDIA_RIM_INNER, theta);
		const p4 = polar(centre, INDIA_HUB_RADIUS, theta + half);
		spokes.push(polygonPath([p1, p2, p3, p4]));
	}

	const field = rectPath(0, 0, length, height);
	const bounds = boundsOfPoints(samplePath(field));

	return {
		height,
		length,
		band,
		centre,
		rimOuter: INDIA_RIM_OUTER,
		rimInner: INDIA_RIM_INNER,
		hubRadius: INDIA_HUB_RADIUS,
		spokeCount: INDIA_SPOKE_COUNT,
		field,
		saffron,
		white,
		green,
		hub,
		spokes,
		bounds
	};
};

export const indiaConstruction = buildIndiaConstruction();
