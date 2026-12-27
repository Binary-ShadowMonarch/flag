import type { Box } from '../geometry/primitives';

export type View = {
	centerX: number;
	centerY: number;
	viewWidth: number;
	viewHeight: number;
};

/**
 * Fit a world-space box inside a canvas viewport, keeping a little breathing
 * room for labels. Orthographic world units are y-up and match Three directly.
 */
export const computeView = (
	box: Box,
	width: number,
	height: number,
	paddingFraction = 0.1
): View => {
	const safeWidth = Math.max(1, width);
	const safeHeight = Math.max(1, height);
	const aspect = safeWidth / safeHeight;
	const boxWidth = Math.max(1e-6, box.maxX - box.minX);
	const boxHeight = Math.max(1e-6, box.maxY - box.minY);
	const padding = Math.max(boxWidth, boxHeight) * paddingFraction;
	let viewWidth = boxWidth + padding * 2;
	let viewHeight = boxHeight + padding * 2;
	if (viewWidth / viewHeight < aspect) {
		viewWidth = viewHeight * aspect;
	} else {
		viewHeight = viewWidth / aspect;
	}
	return {
		centerX: (box.minX + box.maxX) / 2,
		centerY: (box.minY + box.maxY) / 2,
		viewWidth,
		viewHeight
	};
};

/** Apply user zoom and pan on top of the fitted view. */
export const zoomPanView = (
	view: View,
	zoom = 1,
	pan: { x: number; y: number } = { x: 0, y: 0 }
): View => {
	const safeZoom = Number.isFinite(zoom) ? Math.min(8, Math.max(0.5, zoom)) : 1;
	return {
		centerX: view.centerX + (Number.isFinite(pan.x) ? pan.x : 0),
		centerY: view.centerY + (Number.isFinite(pan.y) ? pan.y : 0),
		viewWidth: view.viewWidth / safeZoom,
		viewHeight: view.viewHeight / safeZoom
	};
};

/** Smooth acceleration and deceleration for camera moves. */
export const easeInOutCubic = (t: number): number => {
	const clamped = Math.min(1, Math.max(0, t));
	return clamped < 0.5 ? 4 * clamped * clamped * clamped : 1 - (-2 * clamped + 2) ** 3 / 2;
};

/** Interpolate two fitted views for an animated zoom or pan. */
export const lerpView = (from: View, to: View, t: number): View => {
	const k = Math.min(1, Math.max(0, t));
	return {
		centerX: from.centerX + (to.centerX - from.centerX) * k,
		centerY: from.centerY + (to.centerY - from.centerY) * k,
		viewWidth: from.viewWidth + (to.viewWidth - from.viewWidth) * k,
		viewHeight: from.viewHeight + (to.viewHeight - from.viewHeight) * k
	};
};

export const viewsEqual = (a: View, b: View, epsilon = 1e-5): boolean =>
	Math.abs(a.centerX - b.centerX) <= epsilon &&
	Math.abs(a.centerY - b.centerY) <= epsilon &&
	Math.abs(a.viewWidth - b.viewWidth) <= epsilon &&
	Math.abs(a.viewHeight - b.viewHeight) <= epsilon;
