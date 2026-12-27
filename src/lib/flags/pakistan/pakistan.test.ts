import { describe, expect, it } from 'vitest';
import { boundsOfPoints, samplePath, type Vec2 } from '../../geometry/primitives';
import { frame } from '../../player/frame';
import { PAKISTAN_PALETTE, pakistanConstruction, pakistanFlag } from './index';

const close = (actual: number, expected: number, tolerance = 1e-6) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
};

describe('Pakistan construction golden values', () => {
	it('matches the field, diagonal, crescent circles and star circle', () => {
		const pc = pakistanConstruction;
		close(pc.length, 1.5);
		close(pc.whiteWidth, 0.375);
		close(pc.greenWidth, 1.125);
		close(pc.A.x, 0.9375);
		close(pc.A.y, 0.5);
		close(pc.diagonal.length, 1.505199322, 1e-8);
		close(pc.B.x, 1.014183943, 1e-8);
		close(pc.B.y, 0.568163505, 1e-8);
		close(pc.outer.r, 0.3);
		close(pc.inner.r, 0.25);
		close(pc.starCircle.c.x, 1.086981864, 1e-8);
		close(pc.starCircle.c.y, 0.632872768, 1e-8);
		close(pc.starCircle.r, 0.1);
		close(pc.starTip.x, 1.161722796, 1e-8);
		close(pc.starTip.y, 0.699309152, 1e-8);
	});

	it('intersects the crescent circles at the horns and builds a closed enclosure', () => {
		const pc = pakistanConstruction;
		expect(pc.horns).toHaveLength(2);
		close(pc.horns[0].x, 0.919270395, 1e-8);
		close(pc.horns[0].y, 0.799445624, 1e-8);
		close(pc.horns[1].x, 1.232743217, 1e-8);
		close(pc.horns[1].y, 0.446788699, 1e-8);
		const points = samplePath(pc.crescentPath);
		expect(points.length).toBeGreaterThan(100);
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
	});

	it('places the five star points on the star circle with one on the diagonal', () => {
		const pc = pakistanConstruction;
		const outer = pc.starPoints.filter((_, index) => index % 2 === 0);
		const expected = [
			[1.161722796, 0.699309152],
			[1.046893326, 0.72448559],
			[0.987464853, 0.623056222],
			[1.065565506, 0.535192987],
			[1.173262838, 0.582319889]
		];
		expect(outer).toHaveLength(5);
		outer.forEach((point, index) => {
			close(point.x, expected[index][0], 1e-8);
			close(point.y, expected[index][1], 1e-8);
			close(Math.hypot(point.x - pc.starCircle.c.x, point.y - pc.starCircle.c.y), 0.1, 1e-8);
		});
	});

	it('derives the ratio and keeps final shapes inside bounds and finite', () => {
		const pc = pakistanConstruction;
		close(pc.length / pc.height, pakistanFlag.meta.ratio.w / pakistanFlag.meta.ratio.h);
		const bounds = pc.bounds;
		close(bounds.maxX - bounds.minX, pc.length);
		close(bounds.maxY - bounds.minY, pc.height);
		const finalDisplay = frame(pakistanFlag, pakistanFlag.steps.length - 1, 1);
		expect(finalDisplay.length).toBe(4);
		expect(finalDisplay.every((item) => item.role === 'final')).toBe(true);
		const points: Vec2[] = [];
		for (const item of finalDisplay) {
			expect(item.shape.kind).toBe('fill');
			if (item.shape.kind !== 'fill') continue;
			expect(Object.hasOwn(pakistanFlag.palette, item.shape.color)).toBe(true);
			points.push(...samplePath(item.shape.path));
		}
		expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
		const box = boundsOfPoints(points);
		expect(box.minX).toBeGreaterThanOrEqual(pakistanFlag.bounds.minX - 1e-6);
		expect(box.minY).toBeGreaterThanOrEqual(pakistanFlag.bounds.minY - 1e-6);
		expect(box.maxX).toBeLessThanOrEqual(pakistanFlag.bounds.maxX + 1e-6);
		expect(box.maxY).toBeLessThanOrEqual(pakistanFlag.bounds.maxY + 1e-6);
	});
});

describe('Pakistan palette', () => {
	it('marks dark green approximate and white as named in the resolution', () => {
		expect(PAKISTAN_PALETTE.green.hex).toBe('#01411C');
		expect(PAKISTAN_PALETTE.green.source).toBe('approximate');
		expect(PAKISTAN_PALETTE.white.hex).toBe('#FFFFFF');
		expect(PAKISTAN_PALETTE.white.source).toBe('law');
	});
});
