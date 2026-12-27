import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { FlagPlayer, PLAYER_SPEEDS } from './player.svelte';

/** Deterministic frame clock: every frame advances exactly `frameMs`. */
class FakeClock {
	elapsed = 0;
	frames = 0;
	constructor(
		readonly player: FlagPlayer,
		readonly frameMs = 10
	) {}

	advance(ms: number): void {
		let remaining = ms;
		while (remaining > 1e-9) {
			const step = Math.min(this.frameMs, remaining);
			this.player.tick(step);
			this.elapsed += step;
			this.frames += 1;
			remaining -= step;
		}
	}
}

const duration = (index: number) => nepalFlag.steps[index].durationMs;

describe('FlagPlayer fake-clock playback', () => {
	it('plays, pauses and resumes mid-step without losing progress', () => {
		const player = new FlagPlayer(nepalFlag);
		const clock = new FakeClock(player);
		expect(player.active).toBe(false);
		expect(player.tick(16)).toBe(false);

		player.play();
		expect(player.playing).toBe(true);
		expect(player.active).toBe(true);
		clock.advance(300);
		const midway = 300 / duration(0);
		expect(player.stepIndex).toBe(0);
		expect(player.progress).toBeCloseTo(midway, 4);

		player.pause();
		expect(player.playing).toBe(false);
		expect(player.active).toBe(false);
		clock.advance(500);
		expect(player.progress).toBeCloseTo(midway, 4);
		expect(player.tick(16)).toBe(false);

		player.play();
		clock.advance(200);
		expect(player.progress).toBeCloseTo(500 / duration(0), 4);
		expect(player.stepIndex).toBe(0);
	});

	it('rolls over to the next step and keeps leftover time', () => {
		const player = new FlagPlayer(nepalFlag);
		const clock = new FakeClock(player, 5);
		player.play();
		clock.advance(duration(0) + 250);
		expect(player.stepIndex).toBe(1);
		expect(player.playing).toBe(true);
		expect(player.progress).toBeCloseTo(250 / duration(1), 4);
		expect(clock.elapsed).toBe(duration(0) + 250);
	});

	it('applies playback speed 0.5x, 1x and 2x', () => {
		for (const speed of PLAYER_SPEEDS) {
			const player = new FlagPlayer(nepalFlag, { speed });
			const clock = new FakeClock(player);
			player.play();
			clock.advance(400);
			expect(player.progress).toBeCloseTo((400 * speed) / duration(0), 4);
		}
		const player = new FlagPlayer(nepalFlag);
		player.setSpeed(2);
		expect(player.speed).toBe(2);
		player.setSpeed(7);
		expect(player.speed).toBe(1);
	});

	it('animates a manually selected step once and pauses at its end', () => {
		const player = new FlagPlayer(nepalFlag, { stepIndex: 0, progress: 1 });
		const clock = new FakeClock(player);
		player.setStep(3);
		expect(player.stepIndex).toBe(3);
		expect(player.progress).toBe(0);
		expect(player.tweening).toBe(true);
		expect(player.playing).toBe(false);
		clock.advance(duration(3) / 2);
		expect(player.progress).toBeCloseTo(0.5, 2);
		clock.advance(duration(3));
		expect(player.progress).toBe(1);
		expect(player.tweening).toBe(false);
		expect(player.stepIndex).toBe(3);
		expect(player.active).toBe(false);
	});

	it('keeps playing from a new step when already playing', () => {
		const player = new FlagPlayer(nepalFlag);
		const clock = new FakeClock(player);
		player.play();
		clock.advance(200);
		player.setStep(4);
		expect(player.playing).toBe(true);
		expect(player.stepIndex).toBe(4);
		expect(player.progress).toBe(0);
		clock.advance(300);
		expect(player.progress).toBeCloseTo(300 / duration(4), 4);
	});

	it('seeks instantly and stops playback', () => {
		const player = new FlagPlayer(nepalFlag);
		player.play();
		player.seek(7, 0.25);
		expect(player.stepIndex).toBe(7);
		expect(player.progress).toBe(0.25);
		expect(player.active).toBe(false);
		player.seek(999, 2);
		expect(player.stepIndex).toBe(nepalFlag.steps.length - 1);
		expect(player.progress).toBe(1);
	});

	it('stops at the end of the last step and restarts from the beginning on play', () => {
		const player = new FlagPlayer(nepalFlag);
		const last = nepalFlag.steps.length - 1;
		player.seek(last, 0.5);
		player.play();
		const total = duration(last) * 0.5;
		const clock = new FakeClock(player, 25);
		clock.advance(total + 1000);
		expect(player.stepIndex).toBe(last);
		expect(player.progress).toBe(1);
		expect(player.playing).toBe(false);
		expect(player.atEnd).toBe(true);
		expect(player.active).toBe(false);

		player.play();
		expect(player.stepIndex).toBe(0);
		expect(player.progress).toBe(0);
		expect(player.playing).toBe(true);
	});

	it('plays every step ten times without leaking state', () => {
		const player = new FlagPlayer(nepalFlag);
		const total = nepalFlag.steps.reduce((sum, step) => sum + step.durationMs, 0);
		const clock = new FakeClock(player, 50);
		for (let run = 0; run < 10; run++) {
			player.replay();
			clock.advance(total + 100);
			expect(player.atEnd).toBe(true);
			expect(player.playing).toBe(false);
		}
		// The clock is not driving a task while idle.
		const before = player.progress;
		expect(player.tick(10_000)).toBe(false);
		expect(player.progress).toBe(before);
	});

	it('switches steps instantly under prefers-reduced-motion', () => {
		const player = new FlagPlayer(nepalFlag, { reducedMotion: true });
		player.setStep(5);
		expect(player.stepIndex).toBe(5);
		expect(player.progress).toBe(1);
		expect(player.active).toBe(false);
	});

	it('shows completed states on cadence without drawing under reduced motion', () => {
		const player = new FlagPlayer(nepalFlag, { reducedMotion: true });
		const clock = new FakeClock(player);
		player.play();
		expect(player.progress).toBe(1);
		clock.advance(duration(0) - 10);
		expect(player.stepIndex).toBe(0);
		expect(player.progress).toBe(1);
		expect(player.playing).toBe(true);
		clock.advance(20 + duration(1) / 2);
		expect(player.stepIndex).toBe(1);
		expect(player.progress).toBe(1);
		expect(player.playing).toBe(true);
		clock.advance(100_000);
		expect(player.playing).toBe(false);
		expect(player.atEnd).toBe(true);
		expect(player.progress).toBe(1);
	});
});
