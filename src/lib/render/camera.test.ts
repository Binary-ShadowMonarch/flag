import { describe, expect, it } from 'vitest';
import { computeView, easeInOutCubic, lerpView, viewsEqual, zoomPanView } from './camera';

const wide = { minX: -0.2, minY: -0.2, maxX: 1.2, maxY: 1.4 };

describe('camera view fitting and animation helpers', () => {
	it('fits a box into landscape and portrait viewports without distortion', () => {
		const landscape = computeView(wide, 1200, 600);
		const portrait = computeView(wide, 390, 700);
		expect(landscape.viewWidth / landscape.viewHeight).toBeCloseTo(2, 9);
		expect(portrait.viewWidth / portrait.viewHeight).toBeCloseTo(390 / 700, 9);
		const boxRatio = (wide.maxY - wide.minY) / (wide.maxX - wide.minX);
		expect(landscape.viewHeight / landscape.viewWidth).toBeLessThan(boxRatio + 0.05);
		expect(landscape.centerX).toBeCloseTo(0.5, 9);
		expect(landscape.centerY).toBeCloseTo(0.6, 9);
	});

	it('interpolates views smoothly and reports equality at the endpoints', () => {
		const a = computeView(wide, 1200, 600);
		const b = computeView({ minX: 0, minY: 0.7, maxX: 0.7, maxY: 1.2 }, 1200, 600);
		expect(viewsEqual(a, a)).toBe(true);
		expect(viewsEqual(a, b)).toBe(false);
		const start = lerpView(a, b, 0);
		const end = lerpView(a, b, 1);
		expect(viewsEqual(start, a)).toBe(true);
		expect(viewsEqual(end, b)).toBe(true);
		const mid = lerpView(a, b, 0.5);
		expect(mid.centerX).toBeCloseTo((a.centerX + b.centerX) / 2, 9);
		expect(mid.viewWidth).toBeCloseTo((a.viewWidth + b.viewWidth) / 2, 9);
	});

	it('applies zoom and pan to a fitted view and clamps zoom', () => {
		const fitted = computeView(wide, 1000, 500);
		const zoomed = zoomPanView(fitted, 2, { x: 0.1, y: -0.2 });
		expect(zoomed.viewWidth).toBeCloseTo(fitted.viewWidth / 2, 9);
		expect(zoomed.viewHeight).toBeCloseTo(fitted.viewHeight / 2, 9);
		expect(zoomed.centerX).toBeCloseTo(fitted.centerX + 0.1, 9);
		expect(zoomed.centerY).toBeCloseTo(fitted.centerY - 0.2, 9);
		const clamped = zoomPanView(fitted, 999);
		expect(clamped.viewWidth).toBeCloseTo(fitted.viewWidth / 8, 9);
	});

	it('clamps easing inputs and stays inside [0, 1]', () => {
		expect(easeInOutCubic(-1)).toBe(0);
		expect(easeInOutCubic(0)).toBe(0);
		expect(easeInOutCubic(0.5)).toBe(0.5);
		expect(easeInOutCubic(1)).toBe(1);
		expect(easeInOutCubic(2)).toBe(1);
		for (let i = 0; i <= 20; i++) {
			const v = easeInOutCubic(i / 20);
			expect(v).toBeGreaterThanOrEqual(0);
			expect(v).toBeLessThanOrEqual(1);
		}
	});
});
