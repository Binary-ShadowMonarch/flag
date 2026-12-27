import { describe, expect, it } from 'vitest';
import { renderFlagSvg } from '../export/svg';
import { japanFlag } from '../flags/japan';
import { dimensionLayout } from './geometry';

describe('dimension lines and ghost silhouette', () => {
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

	it('exports dimensions and the faint ghost silhouette during construction', () => {
		const mid = renderFlagSvg(japanFlag, 0, 1, { width: 600 });
		expect(mid).toContain('3/2 H');
		expect(mid).toContain('fill="none"');
		expect(mid).toContain('fill-opacity="0.06"');

		const noGhost = renderFlagSvg(japanFlag, 0, 1, { width: 600, showGhost: false });
		expect(noGhost).not.toContain('fill-opacity="0.06"');
	});

	it('omits the ghost silhouette on the finished flag', () => {
		const done = renderFlagSvg(japanFlag, japanFlag.steps.length - 1, 1, { width: 600 });
		expect(done).not.toContain('fill-opacity="0.06"');
	});
});
