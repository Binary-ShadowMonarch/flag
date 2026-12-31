<script lang="ts">
	import type { Flag } from '../flags/types';
	import { phaseLabel } from '../flags/phases';
	import { renderFlagSvg } from '../export/svg';
	import type { ThemeOverrides } from '../render/colors';
	import { strings } from './strings';

	let {
		flag,
		stepIndex,
		onSelect,
		theme
	}: {
		flag: Flag;
		stepIndex: number;
		onSelect: (index: number) => void;
		theme?: ThemeOverrides;
	} = $props();

	// The SVG is drawn at 300 units wide but shown in a 46×34 px box (40×28 px
	// content). 17 output units therefore stays at or above 1.5 CSS px even for
	// the narrowest square thumbnail.
	const RAIL_RENDER_WIDTH = 300;
	const RAIL_MIN_STROKE_WIDTH = 17;

	const thumbnails = $derived(
		flag.steps.map((_, index) => {
			const svg = renderFlagSvg(flag, index, 1, {
				width: RAIL_RENDER_WIDTH,
				showLabels: false,
				showGuides: true,
				theme,
				minStrokeWidth: RAIL_MIN_STROKE_WIDTH,
				noDimming: true
			});
			return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
		})
	);

	type Group = {
		phase: string;
		first: number;
		last: number;
		items: Array<{ index: number; step: Flag['steps'][number] }>;
	};

	const groups = $derived.by(() => {
		const result: Group[] = [];
		flag.steps.forEach((step, index) => {
			const current = result[result.length - 1];
			if (current && current.phase === step.phase) {
				current.last = step.clause;
				current.items.push({ index, step });
			} else {
				result.push({
					phase: step.phase,
					first: step.clause,
					last: step.clause,
					items: [{ index, step }]
				});
			}
		});
		return result;
	});
</script>

<div class="rail">
	<div class="rail-scroll">
		{#each groups as group (group.phase + group.first)}
			<section class="group" aria-label={phaseLabel(flag.phases, group.phase)}>
				<h2 class="group-title">
					<span>{phaseLabel(flag.phases, group.phase)}</span>
					<span class="range">{strings.rail.groupRange(group.first, group.last)}</span>
				</h2>
				<ul class="items">
					{#each group.items as { index, step } (step.id)}
						<li>
							<button
								type="button"
								class={{ 'rail-item': true, active: index === stepIndex }}
								aria-current={index === stepIndex ? 'step' : undefined}
								aria-label={strings.rail.itemLabel(step.clause, step.title)}
								onclick={() => onSelect(index)}
							>
								<img class="thumb" src={thumbnails[index]} alt="" draggable="false" />
								<span class="num">{step.clause}</span>
								<span class="label">{step.title}</span>
							</button>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</div>

<style>
	.rail {
		display: flex;
		flex-direction: column;
		min-height: 0;
		height: 100%;
	}

	.rail-scroll {
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 12px 8px 20px;
	}

	.group + .group {
		margin-top: 10px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.group-title {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin: 0;
		padding: 6px 10px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.11em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.range {
		font-weight: 500;
		letter-spacing: 0.04em;
		color: var(--dim);
		font-variant-numeric: tabular-nums;
	}

	.items {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.rail-item {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		min-height: 44px;
		padding: 4px 8px 4px 8px;
		border: 0;
		border-left: 3px solid transparent;
		border-radius: 0 8px 8px 0;
		background: transparent;
		color: var(--ink-soft);
		text-align: left;
		transition: background-color 120ms ease;
	}

	.rail-item:hover {
		background: var(--accent-soft);
		color: var(--ink);
	}

	.rail-item.active {
		background: var(--accent-soft);
		border-left-color: var(--accent);
		color: var(--ink);
	}

	.thumb {
		flex: none;
		width: 46px;
		height: 34px;
		padding: 2px;
		border: 1px solid var(--line);
		border-radius: 5px;
		background: var(--paper);
		object-fit: contain;
	}

	.num {
		flex: none;
		display: grid;
		place-items: center;
		width: 23px;
		height: 23px;
		border: 1px solid var(--line-strong);
		border-radius: 50%;
		font-size: 11px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--ink-soft);
	}

	.rail-item.active .num {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-contrast);
	}

	.label {
		font-size: 12px;
		line-height: 1.25;
	}

	@media (prefers-reduced-motion: reduce) {
		.rail-item {
			transition: none;
		}
	}

	@media (max-width: 899px) {
		.rail-scroll {
			padding: 8px 12px 20px;
		}

		.rail-item {
			min-height: 48px;
		}
	}
</style>
