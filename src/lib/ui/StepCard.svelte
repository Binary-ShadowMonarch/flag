<script lang="ts">
	import type { Flag, Step } from '../flags/types';
	import { phaseLabel } from '../flags/phases';
	import Icon from './Icon.svelte';
	import { strings } from './strings';

	let { flag, step }: { flag: Flag; step: Step } = $props();

	const usedPoints = $derived.by(() => {
		const labels: string[] = [];
		const add = (label: string) => {
			if (!labels.includes(label)) labels.push(label);
		};
		for (const primitive of step.adds) {
			if (primitive.shape.kind === 'point') add(primitive.shape.label);
		}
		for (const id of step.highlights) {
			const primitive = step.adds.find((item) => item.id === id);
			if (primitive && primitive.shape.kind === 'point') add(primitive.shape.label);
			if (id.startsWith('pt-')) add(id.slice(3));
		}
		return labels;
	});

	const officialLines = $derived(
		(step.officialText ?? '')
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean)
	);
</script>

<article class="card" aria-labelledby="step-title">
	<div class="eyebrow">
		<span class="step-of">{strings.stepCard.stepOf(step.clause, flag.steps.length)}</span>
		<span class="pills">
			{#if step.kind === 'explainer'}
				<span class="explainer-pill">{strings.stepCard.explainer}</span>
			{/if}
			<span class="phase-pill">{phaseLabel(flag.phases, step.phase)}</span>
		</span>
	</div>

	<h2 id="step-title" class="title">{step.title}</h2>
	<p class="explanation">{step.explanation}</p>

	{#if step.measures && step.measures.length > 0}
		<dl class="measures" aria-label={strings.stepCard.measures}>
			{#each step.measures as measure (measure.label)}
				<div class="measure">
					<dt>{measure.label}</dt>
					<dd>{measure.value}</dd>
				</div>
			{/each}
		</dl>
	{/if}

	{#if usedPoints.length > 0}
		<p class="uses">
			<span class="uses-label">{strings.stepCard.uses}</span>
			<span class="uses-list">{usedPoints.join(', ')}</span>
		</p>
	{/if}

	{#if officialLines.length > 0}
		<details class="official">
			<summary>
				<span>{strings.stepCard.officialText}</span>
				<span class="chevron"><Icon name="chevron-down" size={16} /></span>
			</summary>
			<div class="official-body">
				{#each officialLines as line, index (index)}
					{#if index === 0}
						<p class="source">{line}</p>
					{:else}
						<p class="clause">{line}</p>
					{/if}
				{/each}
				<p class="source-link">
					<a href={flag.meta.source.url} target="_blank" rel="noreferrer">
						{flag.meta.source.title}
					</a>
				</p>
			</div>
		</details>
	{/if}
</article>

<style>
	.card {
		padding: 20px 20px 28px;
		color: var(--ink);
	}

	.eyebrow {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.step-of {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.11em;
		text-transform: uppercase;
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	.pills {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.phase-pill,
	.explainer-pill {
		display: inline-flex;
		align-items: center;
		min-height: 24px;
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.explainer-pill {
		background: var(--panel);
		color: var(--ink-soft);
		border: 1px solid var(--line-strong);
	}

	.title {
		margin: 12px 0 10px;
		font-size: clamp(1.35rem, 1.2rem + 0.6vw, 1.75rem);
		line-height: 1.18;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: var(--ink);
	}

	.explanation {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.62;
		color: var(--ink-soft);
	}

	.measures {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 14px 0 0;
		padding: 0;
	}

	.measure {
		display: flex;
		flex-direction: column;
		gap: 1px;
		min-width: 96px;
		padding: 7px 10px;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
		background: var(--surface);
	}

	.measure dt {
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.measure dd {
		margin: 0;
		font-size: 13px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--ink);
	}

	.uses {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px 10px;
		margin: 14px 0 0;
		font-size: 12.5px;
	}

	.uses-label {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.uses-list {
		color: var(--ink);
		font-weight: 500;
		letter-spacing: 0.04em;
	}

	.official {
		margin-top: 18px;
		padding-top: 8px;
		border-top: 1px solid var(--line);
	}

	.official summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		min-height: 44px;
		padding: 4px 2px;
		cursor: pointer;
		list-style: none;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.official summary::-webkit-details-marker {
		display: none;
	}

	.chevron {
		display: inline-grid;
		place-items: center;
		transition: transform 160ms ease;
	}

	.official[open] .chevron {
		transform: rotate(180deg);
	}

	.official-body {
		padding: 2px 2px 6px;
	}

	.source {
		margin: 0;
		font-size: 11.5px;
		line-height: 1.5;
		letter-spacing: 0.02em;
		color: var(--dim);
	}

	.clause {
		margin: 10px 0 0;
		font-size: 0.875rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}

	.source-link {
		margin: 12px 0 0;
		font-size: 12px;
		line-height: 1.45;
	}

	.source-link a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--accent-ink);
		text-underline-offset: 3px;
		overflow-wrap: anywhere;
	}

	@media (max-width: 899px) {
		.card {
			padding: 16px 16px 24px;
		}

		.title {
			margin-top: 8px;
			font-size: 1.375rem;
		}

		.explanation {
			font-size: 0.9rem;
			line-height: 1.55;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chevron {
			transition: none;
		}
	}
</style>
