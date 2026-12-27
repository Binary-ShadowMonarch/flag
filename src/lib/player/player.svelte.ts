import type { Flag, Step } from '../flags/types';

export const PLAYER_SPEEDS = [0.5, 1, 2] as const;
export type PlayerSpeed = (typeof PLAYER_SPEEDS)[number];

export type PlayerOptions = {
	stepIndex?: number;
	progress?: number;
	playing?: boolean;
	speed?: PlayerSpeed;
	reducedMotion?: boolean;
};

const clamp = (value: number, min: number, max: number) =>
	Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

const clamp01 = (value: number) => clamp(value, 0, 1);

/**
 * All timing state for the construction animation. The class is renderer
 * agnostic: UI and Threlte only call its methods and read its reactive fields.
 */
export class FlagPlayer {
	readonly flag: Flag;

	stepIndex = $state(0);
	/** Progress within the current step, 0..1. */
	progress = $state(0);
	/** Continuous playback: advances through steps until the end. */
	playing = $state(false);
	/** One-shot animation of a manually selected step. */
	tweening = $state(false);
	speed = $state<PlayerSpeed>(1);
	reducedMotion = $state(false);
	private reducedHoldMs = 0;

	constructor(flag: Flag, options: PlayerOptions = {}) {
		this.flag = flag;
		this.stepIndex = this.clampStep(options.stepIndex ?? 0);
		this.progress = options.playing
			? clamp01(options.progress ?? 0)
			: clamp01(options.progress ?? 0);
		this.playing = options.playing ?? false;
		this.speed = this.normalizeSpeed(options.speed ?? 1);
		this.reducedMotion = options.reducedMotion ?? false;
	}

	get steps(): Step[] {
		return this.flag.steps;
	}

	get step(): Step {
		return this.flag.steps[this.stepIndex];
	}

	get stepCount(): number {
		return this.flag.steps.length;
	}

	get isLastStep(): boolean {
		return this.stepIndex >= this.flag.steps.length - 1;
	}

	get atEnd(): boolean {
		return this.isLastStep && this.progress >= 1;
	}

	/** Whether a frame task should be running at all. */
	get active(): boolean {
		return this.playing || this.tweening;
	}

	private clampStep(index: number): number {
		return Math.round(clamp(index, 0, Math.max(0, this.flag.steps.length - 1)));
	}

	private normalizeSpeed(speed: number): PlayerSpeed {
		return (PLAYER_SPEEDS as readonly number[]).includes(speed) ? (speed as PlayerSpeed) : 1;
	}

	private durationOfCurrent(): number {
		const duration = this.flag.steps[this.stepIndex]?.durationMs ?? 0;
		return Number.isFinite(duration) && duration > 0 ? duration : 1;
	}

	setSpeed(speed: number): void {
		this.speed = this.normalizeSpeed(speed);
	}

	setReducedMotion(value: boolean): void {
		this.reducedMotion = value;
		this.reducedHoldMs = 0;
		if (value) {
			if (this.tweening) {
				this.progress = 1;
				this.tweening = false;
			}
			if (this.playing) this.progress = 1;
		}
	}

	play(): void {
		if (this.flag.steps.length === 0) return;
		if (this.atEnd) {
			this.stepIndex = 0;
			this.progress = 0;
		} else if (this.progress >= 1 && !this.isLastStep) {
			// A completed manual step continues from the next clause.
			this.stepIndex += 1;
			this.progress = 0;
		}
		this.tweening = false;
		this.reducedHoldMs = 0;
		if (this.reducedMotion) this.progress = 1;
		this.playing = true;
	}

	pause(): void {
		this.playing = false;
		this.tweening = false;
	}

	togglePlay(): void {
		if (this.playing) this.pause();
		else this.play();
	}

	replay(): void {
		this.stepIndex = 0;
		this.progress = this.reducedMotion ? 1 : 0;
		this.tweening = false;
		this.reducedHoldMs = 0;
		this.playing = true;
	}

	/**
	 * Manual step change. Idle players animate the new step once and pause at
	 * its end; an already-playing player keeps playing from the new step.
	 */
	setStep(index: number, options: { animate?: boolean } = {}): void {
		if (this.flag.steps.length === 0) return;
		const next = this.clampStep(index);
		const animate = options.animate ?? true;
		this.stepIndex = next;
		this.reducedHoldMs = 0;

		if (this.playing) {
			this.progress = this.reducedMotion ? 1 : 0;
			this.tweening = false;
			return;
		}

		if (!animate || this.reducedMotion) {
			this.progress = 1;
			this.tweening = false;
			return;
		}

		this.progress = 0;
		this.tweening = true;
	}

	/** Scrub directly to any step/progress, stopping playback. */
	seek(stepIndex: number, progress: number): void {
		if (this.flag.steps.length === 0) return;
		this.stepIndex = this.clampStep(stepIndex);
		this.progress = clamp01(progress);
		this.playing = false;
		this.tweening = false;
		this.reducedHoldMs = 0;
	}

	seekProgress(progress: number): void {
		this.progress = clamp01(progress);
		this.playing = false;
		this.tweening = false;
		this.reducedHoldMs = 0;
	}

	/**
	 * Advance the clock by deltaMs milliseconds. Returns true when state
	 * changed. Handles speed, mid-step pauses, automatic step rollover and
	 * leftover time across several short steps.
	 */
	tick(deltaMs: number): boolean {
		if (!this.active) return false;
		if (!Number.isFinite(deltaMs) || deltaMs <= 0) return false;

		let remaining = deltaMs * this.speed;
		const epsilon = 1e-9;
		let changed = false;

		if (this.tweening && !this.playing) {
			const duration = this.durationOfCurrent();
			this.progress = clamp01(this.progress + remaining / duration);
			if (this.progress >= 1) {
				this.progress = 1;
				this.tweening = false;
			}
			return true;
		}

		// Reduced motion swaps completed steps at their normal cadence instead of
		// drawing them incrementally.
		if (this.reducedMotion && this.playing) {
			this.reducedHoldMs += remaining;
			let changed = this.progress !== 1;
			this.progress = 1;
			let guard = 0;
			while (this.playing && guard++ < 10_000) {
				const duration = this.durationOfCurrent();
				if (this.reducedHoldMs < duration) break;
				this.reducedHoldMs -= duration;
				changed = true;
				if (!this.isLastStep) {
					this.stepIndex += 1;
				} else {
					this.playing = false;
					break;
				}
			}
			return changed;
		}

		let guard = 0;
		while (remaining > epsilon && this.playing && guard++ < 10_000) {
			const duration = this.durationOfCurrent();
			const timeLeft = (1 - this.progress) * duration;
			if (timeLeft <= epsilon) {
				if (!this.isLastStep) {
					this.stepIndex += 1;
					this.progress = 0;
					changed = true;
					continue;
				}
				this.progress = 1;
				this.playing = false;
				changed = true;
				break;
			}

			if (remaining + epsilon >= timeLeft) {
				remaining -= timeLeft;
				changed = true;
				if (!this.isLastStep) {
					this.stepIndex += 1;
					this.progress = 0;
				} else {
					this.progress = 1;
					this.playing = false;
					break;
				}
			} else {
				this.progress = clamp01(this.progress + remaining / duration);
				remaining = 0;
				changed = true;
			}
		}

		return changed;
	}
}

export const createPlayer = (flag: Flag, options?: PlayerOptions): FlagPlayer =>
	new FlagPlayer(flag, options);
