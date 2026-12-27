import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { buildTimeline, locateTime, timeAt } from './timeline';

describe('construction timeline', () => {
	const timeline = buildTimeline(nepalFlag);
	const total = nepalFlag.steps.reduce((sum, step) => sum + step.durationMs, 0);

	it('lays out every step and the four phases end to end', () => {
		expect(timeline.steps).toHaveLength(24);
		expect(timeline.totalMs).toBe(total);
		expect(timeline.phases.map((phase) => phase.phase)).toEqual(['shape', 'moon', 'sun', 'border']);
		expect(timeline.phases.map((phase) => [phase.startIndex, phase.endIndex])).toEqual([
			[0, 4],
			[5, 17],
			[18, 21],
			[22, 23]
		]);
		expect(timeline.phases.at(-1)?.endMs).toBe(total);
		for (let i = 1; i < timeline.phases.length; i++) {
			expect(timeline.phases[i].startMs).toBe(timeline.phases[i - 1].endMs);
		}
	});

	it('round-trips player positions through global time', () => {
		for (const index of [0, 5, 12, 17, 22, 23]) {
			for (const progress of [0, 0.25, 0.5, 1]) {
				const ms = timeAt(timeline, index, progress);
				const located = locateTime(timeline, ms);
				if (progress === 1 && index < 23) {
					expect(located.stepIndex).toBe(index + 1);
					expect(located.progress).toBe(0);
				} else {
					expect(located.stepIndex).toBe(index);
					expect(located.progress).toBeCloseTo(progress, 4);
				}
			}
		}
	});

	it('clamps out-of-range scrub positions', () => {
		expect(locateTime(timeline, -50)).toEqual({ stepIndex: 0, progress: 0 });
		expect(locateTime(timeline, total + 5000)).toEqual({ stepIndex: 23, progress: 1 });
		expect(locateTime(timeline, Number.NaN)).toEqual({ stepIndex: 0, progress: 0 });
	});
});
