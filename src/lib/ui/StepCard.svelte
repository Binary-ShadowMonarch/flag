<script lang="ts">
	import type { Flag, Measure, Step } from '../flags/types';
	import { phaseLabel } from '../flags/phases';
	import { strings } from './strings';

	let {
		flag,
		step,
		onHoverPrimitive,
		onHoverLabel
	}: {
		flag: Flag;
		step: Step;
		onHoverPrimitive?: (id: string | null) => void;
		onHoverLabel?: (label: string | null) => void;
	} = $props();

	type TabId = 'explain' | 'official' | 'maths';
	const tabs: TabId[] = ['explain', 'official', 'maths'];
	let activeTab = $state<TabId>('explain');

	const tabLabel = (tab: TabId) => strings.stepCard.tabs[tab];

	const selectTab = (tab: TabId, focus = false) => {
		activeTab = tab;
		if (focus) document.getElementById(`step-tab-${tab}`)?.focus();
	};

	const onTabKeydown = (event: KeyboardEvent, current: TabId) => {
		const index = tabs.indexOf(current);
		let next: TabId | undefined;
		if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
		else if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
		else if (event.key === 'Home') next = tabs[0];
		else if (event.key === 'End') next = tabs[tabs.length - 1];
		if (!next) return;
		event.preventDefault();
		selectTab(next, true);
	};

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

	const maths = $derived(step.maths ?? []);

	const highlightMeasure = (measure: Measure | null) => {
		const target = measure?.targets?.[0] ?? null;
		if (!target) return;
		onHoverPrimitive?.(target);
	};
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

	<div class="tabs" role="tablist" aria-label={strings.stepCard.tabsLabel}>
		{#each tabs as tab (tab)}
			<button
				type="button"
				role="tab"
				id={`step-tab-${tab}`}
				class={{ tab: true, active: activeTab === tab }}
				aria-selected={activeTab === tab}
				aria-controls="step-tabpanel"
				tabindex={activeTab === tab ? 0 : -1}
				onclick={() => selectTab(tab)}
				onkeydown={(event) => onTabKeydown(event, tab)}
			>
				{tabLabel(tab)}
				{#if tab === 'maths' && maths.length > 0}
					<span class="tab-count">{maths.length}</span>
				{/if}
			</button>
		{/each}
	</div>

	<div
		class="tab-panel"
		id="step-tabpanel"
		role="tabpanel"
		aria-labelledby={`step-tab-${activeTab}`}
		tabindex="0"
	>
		{#if activeTab === 'explain'}
			<p class="explanation">{step.explanation}</p>
			{#if usedPoints.length > 0}
				<div class="uses">
					<span class="uses-label">{strings.stepCard.uses}</span>
					<span class="uses-list">
						{#each usedPoints as label (label)}
							<button
								type="button"
								class="point-chip"
								aria-label={strings.stepCard.highlightPoint(label)}
								onpointerenter={() => onHoverLabel?.(label)}
								onpointerleave={() => onHoverLabel?.(null)}
								onfocus={() => onHoverLabel?.(label)}
								onblur={() => onHoverLabel?.(null)}
							>
								{label}
							</button>
						{/each}
					</span>
				</div>
			{/if}
		{:else if activeTab === 'official'}
			{#if officialLines.length > 0}
				<div class="official-body">
					{#each officialLines as line, index (index)}
						{#if index === 0}
							<p class="source">{line}</p>
						{:else}
							<p class="clause">{line}</p>
						{/if}
					{/each}
				</div>
			{:else}
				<p class="empty" id="official-empty">{strings.stepCard.noOfficialText}</p>
			{/if}
			<ul class="source-list">
				{#each flag.meta.sources as source (source.url)}
					<li>
						<a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
						<span class="source-kind {source.kind}">{strings.sourceKinds[source.kind]}</span>
						{#if source.note}<span class="source-note">{source.note}</span>{/if}
					</li>
				{/each}
			</ul>
		{:else}
			{#if maths.length > 0}
				<dl class="maths">
					{#each maths as item (item.label)}
						<div class="math-row">
							<dt>{item.label}</dt>
							<dd>
								{#if item.formula}<span class="formula">{item.formula}</span>{/if}
								{#if item.value}<span class="value">= {item.value}</span>{/if}
							</dd>
						</div>
					{/each}
				</dl>
				<p class="math-note">{strings.stepCard.mathsNote}</p>
			{:else}
				<p class="empty">{strings.stepCard.noMaths}</p>
			{/if}
		{/if}
	</div>

	{#if step.measures && step.measures.length > 0}
		<div class="measures" role="group" aria-label={strings.stepCard.measures}>
			{#each step.measures as measure (measure.label)}
				{#if measure.targets?.length}
					<button
						type="button"
						class="measure linked"
						onpointerenter={() => highlightMeasure(measure)}
						onpointerleave={() => highlightMeasure(null)}
						onfocus={() => highlightMeasure(measure)}
						onblur={() => highlightMeasure(null)}
						onclick={() => highlightMeasure(measure)}
					>
						<span class="measure-label">{measure.label}</span>
						<span class="measure-value">{measure.value}</span>
					</button>
				{:else}
					<div class="measure">
						<span class="measure-label">{measure.label}</span>
						<span class="measure-value">{measure.value}</span>
					</div>
				{/if}
			{/each}
		</div>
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
		margin: 12px 0 12px;
		font-size: clamp(1.35rem, 1.2rem + 0.6vw, 1.75rem);
		line-height: 1.18;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: var(--ink);
	}

	.tabs {
		display: flex;
		gap: 2px;
		border-bottom: 1px solid var(--line);
	}

	.tab {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 40px;
		padding: 6px 10px;
		border: 0;
		border-radius: 8px 8px 0 0;
		background: transparent;
		color: var(--ink-soft);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	.tab:hover {
		background: var(--accent-soft);
		color: var(--ink);
	}

	.tab.active {
		color: var(--accent-ink);
	}

	.tab.active::after {
		content: '';
		position: absolute;
		left: 8px;
		right: 8px;
		bottom: -1px;
		height: 2px;
		border-radius: 2px;
		background: var(--accent);
	}

	.tab-count {
		display: inline-grid;
		place-items: center;
		min-width: 17px;
		height: 17px;
		padding: 0 4px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 10px;
		font-variant-numeric: tabular-nums;
	}

	.tab-panel {
		min-height: 176px;
		padding: 14px 2px 4px;
		font-size: 0.9375rem;
		line-height: 1.62;
		color: var(--ink-soft);
	}

	.tab-panel:focus-visible {
		outline-offset: 2px;
		border-radius: 6px;
	}

	.explanation {
		margin: 0;
	}

	.uses {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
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
		display: inline-flex;
		flex-wrap: wrap;
		gap: 5px;
	}

	.point-chip {
		display: inline-grid;
		place-items: center;
		min-width: 26px;
		min-height: 26px;
		padding: 2px 7px;
		border: 1px solid var(--line-strong);
		border-radius: 7px;
		background: var(--surface);
		color: var(--ink);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	.point-chip:hover,
	.point-chip:focus-visible {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--accent-ink);
	}

	.official-body {
		padding: 0 0 2px;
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

	.source-list {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 0.82rem;
	}

	.source-list li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px;
	}

	.source-list a {
		color: var(--accent-ink);
		text-underline-offset: 2px;
		overflow-wrap: anywhere;
	}

	.source-kind {
		padding: 1px 6px;
		border: 1px solid var(--line-strong);
		border-radius: 999px;
		font-size: 9px;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.source-kind.primary,
	.source-kind.government {
		border-color: transparent;
		background: var(--accent-soft);
		color: var(--accent-ink);
	}

	.source-note {
		flex-basis: 100%;
		color: var(--ink-soft);
	}

	.source-link a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--accent-ink);
		text-underline-offset: 3px;
		overflow-wrap: anywhere;
	}

	.maths {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
	}

	.math-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 12px;
		padding: 8px 10px;
		border: 1px solid var(--line);
		border-radius: 8px;
		background: var(--surface);
	}

	.math-row dt {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.math-row dd {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0;
		font-variant-numeric: tabular-nums;
		color: var(--ink);
	}

	.formula {
		font-weight: 500;
	}

	.value {
		color: var(--accent-ink);
		font-weight: 600;
	}

	.math-note,
	.empty {
		margin: 12px 0 0;
		font-size: 12px;
		line-height: 1.5;
		color: var(--dim);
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
		color: inherit;
		text-align: left;
	}

	.measure.linked:hover,
	.measure.linked:focus-visible {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.measure-label {
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.measure-value {
		font-size: 13px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--ink);
	}

	@media (max-width: 899px) {
		.card {
			padding: 16px 16px 24px;
		}

		.title {
			margin-top: 8px;
			font-size: 1.375rem;
		}

		.tab-panel {
			min-height: 150px;
		}

		.explanation {
			font-size: 0.9rem;
			line-height: 1.55;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tab,
		.point-chip {
			transition: none;
		}
	}
</style>
