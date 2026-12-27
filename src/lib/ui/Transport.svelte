<script lang="ts">
	import { phaseColors } from '../accent';
	import type { Flag } from '../flags/types';
	import { phaseLabel } from '../flags/phases';
	import type { FlagPlayer } from '../player/player.svelte';
	import { locateTime, timeAt, type Timeline } from '../player/timeline';
	import Icon from './Icon.svelte';
	import { strings } from './strings';

	let {
		flag,
		player,
		timeline,
		onStep
	}: {
		flag: Flag;
		player: FlagPlayer;
		timeline: Timeline;
		onStep: (index: number) => void;
	} = $props();

	const sliderStep = 50;
	const elapsed = $derived(timeAt(timeline, player.stepIndex, player.progress));
	const percent = $derived(
		timeline.totalMs > 0 ? Math.min(100, Math.max(0, (elapsed / timeline.totalMs) * 100)) : 0
	);
	const stepCount = $derived(flag.steps.length);
	const paletteOrder = $derived(phaseColors(flag));
	const segmentColors = $derived(
		timeline.phases.map((phase) => {
			const index = flag.phases.findIndex((item) => item.id === phase.phase);
			return index >= 0 && paletteOrder.length > 0
				? paletteOrder[index % paletteOrder.length]
				: 'var(--accent)';
		})
	);
	const atStart = $derived(player.stepIndex === 0);
	const atEnd = $derived(player.stepIndex >= stepCount - 1);
	const valueText = $derived(
		strings.transport.progressValue(player.stepIndex + 1, stepCount, Math.round(percent))
	);

	const handleScrub = (event: Event) => {
		const ms = Number((event.currentTarget as HTMLInputElement).value);
		const position = locateTime(timeline, ms);
		player.seek(position.stepIndex, position.progress);
	};
</script>

<footer class="transport" aria-label={strings.transport.progress}>
	<div class="controls">
		<button
			type="button"
			class="control"
			aria-label={strings.transport.replay}
			title={strings.transport.replay}
			onclick={() => player.replay()}
		>
			<Icon name="replay" />
		</button>
		<button
			type="button"
			class="control"
			aria-label={strings.transport.previous}
			title={strings.transport.previous}
			disabled={atStart}
			onclick={() => onStep(player.stepIndex - 1)}
		>
			<Icon name="previous" />
		</button>
		<button
			type="button"
			class="control primary"
			aria-label={player.playing ? strings.transport.pause : strings.transport.play}
			title={player.playing ? strings.transport.pause : strings.transport.play}
			onclick={() => player.togglePlay()}
		>
			<Icon name={player.playing ? 'pause' : 'play'} size={22} />
		</button>
		<button
			type="button"
			class="control"
			aria-label={strings.transport.next}
			title={strings.transport.next}
			disabled={atEnd}
			onclick={() => onStep(player.stepIndex + 1)}
		>
			<Icon name="next" />
		</button>
	</div>

	<div class="scrubber">
		<div class="progress-track" aria-hidden="true">
			<div class="segments">
				{#each timeline.phases as phase, index (`${phase.phase}-${phase.startIndex}`)}
					<span
						class="segment"
						style:flex-grow={phase.durationMs}
						style:background={segmentColors[index]}
						title={phaseLabel(flag.phases, phase.phase)}
					></span>
				{/each}
			</div>
			<div class="progress-fill" style:width="{percent}%"></div>
			<div class="progress-thumb" style:left="{percent}%"></div>
		</div>
		<input
			class="range"
			type="range"
			min="0"
			max={timeline.totalMs}
			step={sliderStep}
			value={elapsed}
			aria-label={strings.transport.progress}
			aria-valuetext={valueText}
			oninput={handleScrub}
		/>
	</div>

	<div class="readout" aria-hidden="true">
		<span class="count">{player.stepIndex + 1}<span class="of">/{stepCount}</span></span>
		<span class="percent">{Math.round(percent)}%</span>
	</div>
</footer>

<style>
	.transport {
		display: flex;
		align-items: center;
		gap: 16px;
		min-height: 68px;
		padding: 10px 18px;
		background: var(--surface);
		color: var(--ink);
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 4px;
		flex: none;
	}

	.control {
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 50%;
		background: transparent;
		color: var(--ink);
		transition:
			background-color 120ms ease,
			border-color 120ms ease;
	}

	.control:hover:not(:disabled) {
		background: var(--accent-soft);
	}

	.control:disabled {
		opacity: 0.36;
		cursor: not-allowed;
	}

	.control.primary {
		margin: 0 4px;
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-contrast);
	}

	.control.primary:hover:not(:disabled) {
		background: var(--accent-ink);
		border-color: var(--accent-ink);
		color: var(--accent-contrast);
	}

	.scrubber {
		position: relative;
		flex: 1 1 auto;
		min-width: 80px;
		height: 44px;
		display: flex;
		align-items: center;
	}

	.progress-track {
		position: relative;
		width: 100%;
		height: 10px;
		border-radius: 999px;
		background: var(--panel);
		border: 1px solid var(--line);
	}

	.segments {
		position: absolute;
		inset: 0;
		display: flex;
		overflow: hidden;
		border-radius: inherit;
	}

	.segment {
		flex-basis: 0;
		opacity: 0.55;
		border-right: 1px solid var(--line-strong);
	}

	.segment:last-child {
		border-right: 0;
	}

	.progress-fill {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		border-radius: 999px;
		background: var(--accent);
		pointer-events: none;
	}

	.progress-thumb {
		position: absolute;
		top: 50%;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		border: 2px solid var(--accent);
		background: var(--surface);
		transform: translate(-50%, -50%);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
		pointer-events: none;
	}

	.range {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 44px;
		margin: 0;
		opacity: 0;
		cursor: pointer;
		appearance: auto;
	}

	.range:focus-visible {
		outline: none;
	}

	.scrubber:has(.range:focus-visible) .progress-track {
		outline: 2px solid var(--accent-ring);
		outline-offset: 4px;
	}

	.readout {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 1px;
		flex: none;
		min-width: 56px;
		font-variant-numeric: tabular-nums;
	}

	.count {
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
	}

	.of {
		font-weight: 400;
		color: var(--ink-soft);
	}

	.percent {
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.06em;
		color: var(--ink-soft);
	}

	@media (max-width: 599px) {
		.transport {
			gap: 8px;
			padding: 8px 10px;
		}

		.control {
			width: 44px;
			height: 44px;
		}

		.readout {
			display: none;
		}

		.progress-thumb {
			width: 14px;
			height: 14px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.control {
			transition: none;
		}
	}
</style>
