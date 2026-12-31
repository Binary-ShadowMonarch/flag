import { describe, expect, it } from 'vitest';
import { renderFlagSvg } from '../export/svg';
import { japanFlag } from '../flags/japan';
import { dimensionLayout } from './geometry';

describe('dimension layout and canvas output', () => {
	it('offsets the dimension bracket and label to the chosen side', () => {
		const layout = dimensionLayout({
			kind: 'dimension',
			a: { x: 0, y: 0 },
			b: { x: 1.5, y: 0 },
			label: '3/2 H',
			offset: -0.14
		});
		expect(layout.points).toHaveLength(4);
		expect(layout.points[0]).toEqual({ x: 0, y: 0 });
		expect(layout.points[1].x).toBeCloseTo(0, 9);
		expect(layout.points[1].y).toBeCloseTo(-0.14, 9);
		expect(layout.points[2].x).toBeCloseTo(1.5, 9);
		expect(layout.points[2].y).toBeCloseTo(-0.14, 9);
		expect(layout.points[3]).toEqual({ x: 1.5, y: 0 });
		expect(layout.labelAt.y).toBeLessThan(-0.14);
	});

	it('draws no measurement brackets or finished-flag preview', () => {
		const mid = renderFlagSvg(japanFlag, 0, 1, { width: 600 });
		expect(mid).not.toContain('3/2 H');
		expect(mid).not.toContain('fill-opacity="0.06"');
	});
});
