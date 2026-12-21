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
