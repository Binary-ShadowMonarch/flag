import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { frame } from './frame';

const stepIndex = (clause: number) => nepalFlag.steps.findIndex((step) => step.clause === clause);

describe('frame', () => {
	it('shows only the primitives added through the requested step', () => {
		const display = frame(nepalFlag, stepIndex(5), 1);
		expect(display).toHaveLength(17);
		expect(display.some((item) => item.shape.kind === 'fill')).toBe(false);
		expect(display.every((item) => item.progress === 1)).toBe(true);
		expect(display.find((item) => item.id === 'seg-CG')?.emphasis).toBe('current');
	});

	it('tints white fills crimson until the border step', () => {
		const moon = frame(nepalFlag, stepIndex(18), 1).filter((item) => item.id.startsWith('fill-'));
		expect(moon.length).toBeGreaterThan(0);
		expect(moon.every((item) => item.tinted)).toBe(true);

		const sun = frame(nepalFlag, stepIndex(22), 1).filter((item) => item.id.startsWith('fill-sun'));
		expect(sun.length).toBeGreaterThan(0);
		expect(sun.every((item) => item.tinted)).toBe(true);

		const border = frame(nepalFlag, stepIndex(23), 1).filter((item) => item.shape.kind === 'fill');
		expect(border.length).toBeGreaterThan(0);
		expect(border.every((item) => !item.tinted)).toBe(true);
	});

	it('marks the current step and keeps earlier moon arcs dim', () => {
		const display = frame(nepalFlag, stepIndex(18), 1);
		const byId = new Map(display.map((item) => [item.id, item]));
		expect(byId.get('fill-moon-tri-0')?.emphasis).toBe('current');
		expect(byId.get('arc-14')?.emphasis).toBe('dim');
		expect(byId.get('arc-16')?.emphasis).toBe('dim');
		expect(byId.get('arc-17')?.emphasis).toBe('dim');
		expect(byId.get('seg-AB')?.emphasis).toBe('dim');
		expect(byId.get('seg-AB')?.opacity).toBeLessThan(1);
	});

	it('is deterministic for a given step and progress, clamping out-of-range input', () => {
		const a = frame(nepalFlag, 999, 2);
		const b = frame(nepalFlag, nepalFlag.steps.length - 1, 1);
		expect(a).toEqual(b);
	});

	it('fades guides and labels away on the final step while keeping final fills opaque', () => {
		const mid = frame(nepalFlag, stepIndex(24), 0.4);
		const guides = mid.filter((item) => item.role !== 'final');
		const finals = mid.filter((item) => item.role === 'final');
		expect(guides.length).toBeGreaterThan(0);
		expect(guides.every((item) => Math.abs(item.opacity - 0.6) < 1e-9)).toBe(true);
		expect(guides.every((item) => Math.abs(item.labelOpacity - 0.6) < 1e-9)).toBe(true);
		expect(finals.length).toBeGreaterThan(0);
		expect(finals.every((item) => item.opacity === 1)).toBe(true);

		const done = frame(nepalFlag, stepIndex(24), 1);
		expect(done.filter((item) => item.shape.kind === 'fill')).toHaveLength(25);
		expect(done.filter((item) => item.shape.kind === 'edge')).toHaveLength(1);
		expect(done.every((item) => !item.tinted)).toBe(true);
	});

	it('respects per-primitive timing within a step', () => {
		const start = frame(nepalFlag, stepIndex(2), 0);
		expect(start.some((item) => item.id === 'pt-A')).toBe(true);
		expect(start.some((item) => item.id === 'seg-AB')).toBe(true);
		expect(start.some((item) => item.id === 'seg-AC')).toBe(false);
		expect(start.some((item) => item.id === 'pt-C')).toBe(false);

		const partial = frame(nepalFlag, stepIndex(2), 0.25);
		expect(partial.find((item) => item.id === 'seg-AC')?.progress).toBeCloseTo(0.25);

		const early = frame(nepalFlag, stepIndex(18), 0.05);
		expect(early.some((item) => item.id === 'fill-moon-tri-0')).toBe(true);
		expect(early.some((item) => item.id === 'fill-moon-crescent')).toBe(false);
		const tri0 = early.find((item) => item.id === 'fill-moon-tri-0')!;
		expect(tri0.progress).toBeGreaterThan(0);
		expect(tri0.progress).toBeLessThan(1);
	});
});
