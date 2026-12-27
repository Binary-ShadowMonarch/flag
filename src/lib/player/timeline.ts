import type { Flag, Step, StepPhase } from '../flags/types';

export type TimelineStep = {
	index: number;
	step: Step;
	startMs: number;
	endMs: number;
	durationMs: number;
};

export type TimelinePhase = {
	phase: StepPhase;
	startMs: number;
	endMs: number;
	durationMs: number;
	startIndex: number;
	endIndex: number;
};

export type Timeline = {
	totalMs: number;
	steps: TimelineStep[];
	phases: TimelinePhase[];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Lay the steps end to end on a single global time axis and group contiguous
 * steps into the four construction phases. Used by the scrubber.
 */
export const buildTimeline = (flag: Flag): Timeline => {
	const steps: TimelineStep[] = [];
	const phases: TimelinePhase[] = [];
	let cursor = 0;

	flag.steps.forEach((step, index) => {
		const durationMs =
			Number.isFinite(step.durationMs) && step.durationMs > 0 ? step.durationMs : 1;
		const entry: TimelineStep = {
			index,
			step,
			startMs: cursor,
			endMs: cursor + durationMs,
			durationMs
		};
		steps.push(entry);
		cursor += durationMs;

		const last = phases[phases.length - 1];
		if (last && last.phase === step.phase) {
			last.endMs = entry.endMs;
			last.durationMs = last.endMs - last.startMs;
			last.endIndex = index;
		} else {
			phases.push({
				phase: step.phase,
				startMs: entry.startMs,
				endMs: entry.endMs,
				durationMs,
				startIndex: index,
				endIndex: index
			});
		}
	});

	return { totalMs: cursor, steps, phases };
};

/** Global time in milliseconds for a player position. */
export const timeAt = (timeline: Timeline, stepIndex: number, progress: number): number => {
	if (timeline.steps.length === 0) return 0;
	const index = clamp(Math.round(stepIndex), 0, timeline.steps.length - 1);
	const entry = timeline.steps[index];
	return entry.startMs + clamp(progress, 0, 1) * entry.durationMs;
};

/** Player position for a global time, clamped to the construction's length. */
export const locateTime = (
	timeline: Timeline,
	ms: number
): { stepIndex: number; progress: number } => {
	if (timeline.steps.length === 0) return { stepIndex: 0, progress: 0 };
	const time = clamp(Number.isFinite(ms) ? ms : 0, 0, timeline.totalMs);
	if (time >= timeline.totalMs) {
		return { stepIndex: timeline.steps.length - 1, progress: 1 };
	}
	for (const entry of timeline.steps) {
		if (time < entry.endMs) {
			return {
				stepIndex: entry.index,
				progress: clamp((time - entry.startMs) / entry.durationMs, 0, 1)
			};
		}
	}
	const last = timeline.steps[timeline.steps.length - 1];
	return { stepIndex: last.index, progress: 1 };
};
