<script lang="ts">
	import { goto } from '$app/navigation';
	import type { Flag, PaletteSource } from '../flags/types';
	import { listMeta } from '../flags/registry';
	import Icon from './Icon.svelte';
	import { strings } from './strings';

	let {
		flag,
		onReplay,
		onClose
	}: {
		flag: Flag;
		onReplay: () => void;
		onClose: () => void;
	} = $props();

	const palette = $derived(
		Object.entries(flag.palette).map(([key, entry]) => ({
			key,
			...entry
		}))
	);

	const entries = listMeta();
	const nextFlag = $derived.by(() => {
		if (entries.length < 2) return null;
		const index = entries.findIndex((entry) => entry.id === flag.id);
		const next = entries[(Math.max(0, index) + 1) % entries.length];
		return next && next.id !== flag.id ? next : null;
	});

	const ratioLabel = $derived.by(() => {
		const format = (value: number) => {
			if (!Number.isFinite(value)) return '—';
			return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(3)));
		};
		return `${format(flag.meta.ratio.w)}:${format(flag.meta.ratio.h)}`;
	});

	const adoptedLabel = $derived.by(() => {
		const raw = flag.meta.adopted;
		const date = new Date(`${raw}T00:00:00Z`);
		if (Number.isNaN(date.getTime())) return raw;
		return date.toLocaleDateString('en', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			timeZone: 'UTC'
		});
	});

	const sourceLabel = (source: PaletteSource) => strings.finale.swatchSources[source];

	const goNext = () => {
		if (nextFlag) void goto(`/flags/${nextFlag.id}`);
	};

	const replay = () => {
		onReplay();
		onClose();
	};
</script>

<div class="finale">
	<header class="panel-head">
		<div>
			<span class="eyebrow">{strings.gallery.completed}</span>
			<h2 id="finale-title">{strings.finale.title}</h2>
		</div>
		<button
			type="button"
			class="icon-button"
			aria-label={strings.finale.close}
			title={strings.finale.close}
			onclick={onClose}
		>
			<Icon name="close" />
		</button>
	</header>

	<div class="panel-body">
		<p class="subtitle">{strings.finale.subtitle(flag.copy.title)}</p>

		<section aria-labelledby="finale-colours-title">
			<h3 id="finale-colours-title">{strings.finale.colours}</h3>
			<ul class="swatches">
				{#each palette as item (item.key)}
					<li>
						<span class="swatch" style:background={item.hex}></span>
						<span class="swatch-text">
							<span class="swatch-head">
								<strong>{item.name}</strong>
								<code>{item.hex.toUpperCase()}</code>
							</span>
							{#if item.meaning}<span class="meaning">{item.meaning}</span>{/if}
							{#if item.note}<span class="meaning">{item.note}</span>{/if}
							<span class="source-pill {item.source}">{sourceLabel(item.source)}</span>
						</span>
					</li>
				{/each}
			</ul>
		</section>

		<section class="facts-row" aria-labelledby="finale-proportions-title">
			<div class="fact-block">
				<h3 id="finale-proportions-title">{strings.finale.proportions}</h3>
				<p class="fact-value">{ratioLabel}</p>
			</div>
			<div class="fact-block">
				<h3>{strings.finale.adopted}</h3>
				<p class="fact-value">{adoptedLabel}</p>
			</div>
		</section>

		{#if flag.copy.facts && flag.copy.facts.length > 0}
			<section aria-labelledby="finale-notes-title">
				<h3 id="finale-notes-title">{strings.finale.facts}</h3>
				<ul class="facts-list">
					{#each flag.copy.facts as fact (fact)}
						<li>{fact}</li>
					{/each}
				</ul>
			</section>
		{/if}

		<div class="actions">
			<button type="button" class="primary" onclick={replay}>
				<Icon name="replay" size={18} />
				{strings.finale.replay}
			</button>
			{#if nextFlag}
				<button type="button" class="secondary" onclick={goNext}>
					{strings.finale.nextFlag}
					<span>{nextFlag.title}</span>
					<Icon name="next" size={17} />
				</button>
			{/if}
		</div>
	</div>
</div>

<style>
	.finale {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.panel-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 10px 12px 20px;
		border-bottom: 1px solid var(--line);
	}

	.eyebrow {
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--accent-ink);
	}

	h2 {
		margin: 2px 0 0;
		font-size: 1.25rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.icon-button {
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: var(--ink);
	}

	.icon-button:hover {
		background: var(--accent-soft);
	}

	.panel-body {
		padding: 16px 20px 22px;
		overflow-y: auto;
		font-size: 0.9rem;
		line-height: 1.55;
		color: var(--ink-soft);
	}

	.subtitle {
		margin: 0 0 16px;
		color: var(--ink);
	}

	section + section {
		margin-top: 18px;
	}

	h3 {
		margin: 0 0 8px;
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.swatches {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin: 0;
		padding: 0;
	}

	.swatches li {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.swatch {
		flex: none;
		width: 34px;
		height: 34px;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
	}

	.swatch-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.swatch-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 8px;
		color: var(--ink);
	}

	.swatch-head code {
		font-size: 11px;
		color: var(--ink-soft);
	}

	.meaning {
		font-size: 12px;
		color: var(--ink-soft);
	}

	.source-pill {
		align-self: flex-start;
		margin-top: 3px;
		padding: 1px 7px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 9.5px;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.source-pill.approximate {
		background: var(--panel);
		color: var(--ink-soft);
		border: 1px solid var(--line-strong);
	}

	.facts-row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.fact-block {
		padding: 10px 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--surface);
	}

	.fact-block h3 {
		margin-bottom: 3px;
	}

	.fact-value {
		margin: 0;
		color: var(--ink);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.facts-list {
		margin: 0;
		padding-left: 18px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 22px;
	}

	.actions button {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		padding: 8px 14px;
		border-radius: 10px;
		font-size: 13px;
		font-weight: 600;
	}

	.actions .primary {
		border: 1px solid var(--accent);
		background: var(--accent);
		color: var(--accent-contrast);
	}

	.actions .primary:hover {
		background: var(--accent-ink);
		border-color: var(--accent-ink);
	}

	.actions .secondary {
		border: 1px solid var(--line-strong);
		background: var(--surface);
		color: var(--ink);
	}

	.actions .secondary span {
		color: var(--ink-soft);
		font-weight: 500;
	}

	.actions .secondary:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
</style>
