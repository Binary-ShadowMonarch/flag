<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { listMeta, load } from '../flags/registry';
	import { sourceSearchText } from '../flags/sources';
	import Dialog from './Dialog.svelte';
	import Icon from './Icon.svelte';
	import { OPEN_PALETTE_EVENT } from './palette';
	import { strings } from './strings';

	type PaletteItem = {
		id: string;
		kind: 'flag' | 'step';
		label: string;
		sublabel: string;
		href: string;
		search: string;
	};

	let open = $state(false);
	let query = $state('');
	let activeIndex = $state(0);
	let loading = $state(false);
	let loaded = $state(false);
	let inputEl = $state<HTMLInputElement | null>(null);
	let stepItems = $state<PaletteItem[]>([]);

	const entries = listMeta();
	const flagItems: PaletteItem[] = entries.map((entry) => ({
		id: `flag-${entry.id}`,
		kind: 'flag',
		label: entry.title,
		sublabel: `${entry.meta.officialName} · ${strings.provenance[entry.meta.provenance]}`,
		href: `/flags/${entry.id}`,
		search: `${entry.title} ${entry.meta.country} ${entry.meta.officialName} ${sourceSearchText(entry.meta)}`
	}));

	const filtered = $derived.by(() => {
		const items = [...flagItems, ...stepItems];
		const needle = query.trim().toLowerCase();
		if (!needle) return items;
		return items.filter((item) => item.search.toLowerCase().includes(needle));
	});

	const loadStepItems = async () => {
		if (loaded || loading) return;
		loading = true;
		const next: PaletteItem[] = [];
		const loads = await Promise.all(
			entries.map(async (entry) => ({ entry, flag: await load(entry.id) }))
		);
		for (const { entry, flag } of loads) {
			if (!flag) continue;
			for (const step of flag.steps) {
				next.push({
					id: `step-${entry.id}-${step.id}`,
					kind: 'step',
					label: step.title,
					sublabel: `${entry.title} · Step ${step.clause}`,
					href: `/flags/${entry.id}?step=${step.clause}`,
					search: `${step.title} ${entry.title} ${entry.meta.country} step ${step.clause}`
				});
			}
		}
		stepItems = next;
		loaded = true;
		loading = false;
	};

	const openPalette = () => {
		open = true;
		query = '';
		activeIndex = 0;
		void loadStepItems();
	};

	const choose = (item: PaletteItem | undefined) => {
		if (!item) return;
		open = false;
		void goto(item.href);
	};

	const onKeydown = (event: KeyboardEvent) => {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			if (open) open = false;
			else openPalette();
			return;
		}
		if (!open) return;
		if (event.key === 'ArrowDown') {
			if (filtered.length === 0) return;
			event.preventDefault();
			activeIndex = (activeIndex + 1) % filtered.length;
		} else if (event.key === 'ArrowUp') {
			if (filtered.length === 0) return;
			event.preventDefault();
			activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
		} else if (event.key === 'Enter') {
			event.preventDefault();
			choose(filtered[activeIndex]);
		}
	};

	onMount(() => {
		const onOpen = () => {
			if (!open) openPalette();
		};
		window.addEventListener('keydown', onKeydown);
		window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
		return () => {
			window.removeEventListener('keydown', onKeydown);
			window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
		};
	});

	$effect(() => {
		const items = filtered;
		if (activeIndex >= items.length) activeIndex = 0;
	});

	$effect(() => {
		if (!open) return;
		void query;
		void tick().then(() => inputEl?.focus());
	});
</script>

<Dialog bind:open labelledBy="palette-title">
	<div class="palette">
		<header class="palette-head">
			<h2 id="palette-title">{strings.commandPalette.title}</h2>
			<button
				type="button"
				class="close"
				aria-label={strings.commandPalette.close}
				title={strings.commandPalette.close}
				onclick={() => (open = false)}
			>
				<Icon name="close" size={18} />
			</button>
		</header>
		<div class="search-row">
			<Icon name="search" size={18} />
			<input
				bind:this={inputEl}
				type="search"
				role="combobox"
				aria-label={strings.commandPalette.title}
				aria-expanded="true"
				aria-controls="palette-results"
				aria-activedescendant={filtered[activeIndex]
					? `palette-${filtered[activeIndex].id}`
					: undefined}
				aria-autocomplete="list"
				placeholder={strings.commandPalette.placeholder}
				autocomplete="off"
				bind:value={query}
				oninput={() => (activeIndex = 0)}
			/>
			<kbd>{strings.commandPalette.openKey}</kbd>
		</div>
		{#if loading && stepItems.length === 0}
			<p class="hint">{strings.commandPalette.loading}</p>
		{/if}
		<ul class="results" id="palette-results" role="listbox">
			{#each filtered as item, index (item.id)}
				<li role="presentation">
					<button
						type="button"
						id={`palette-${item.id}`}
						role="option"
						aria-selected={index === activeIndex}
						class={{ active: index === activeIndex }}
						onclick={() => choose(item)}
						onpointerenter={() => (activeIndex = index)}
					>
						<span class="kind {item.kind}">
							{item.kind === 'flag' ? 'Flag' : 'Step'}
						</span>
						<span class="text">
							<span class="label">{item.label}</span>
							<span class="sublabel">{item.sublabel}</span>
						</span>
					</button>
				</li>
			{/each}
			{#if filtered.length === 0 && !loading}
				<li class="empty" role="presentation">{strings.commandPalette.empty}</li>
			{/if}
		</ul>
	</div>
</Dialog>

<style>
	.palette {
		display: flex;
		flex-direction: column;
		max-height: min(76dvh, 560px);
	}

	.palette-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 10px 6px 18px;
	}

	h2 {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.close {
		display: inline-grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 9px;
		background: transparent;
		color: var(--ink);
	}

	.close:hover {
		background: var(--accent-soft);
	}

	.search-row {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 12px 8px;
		padding: 0 12px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--paper);
		color: var(--ink-soft);
	}

	.search-row:focus-within {
		border-color: var(--accent);
		outline: 2px solid var(--accent-ring);
		outline-offset: 1px;
	}

	.search-row input {
		flex: 1;
		min-width: 0;
		min-height: 44px;
		border: 0;
		outline: none;
		background: transparent;
		color: var(--ink);
		font-size: 14px;
	}

	kbd {
		flex: none;
		padding: 2px 6px;
		border: 1px solid var(--line-strong);
		border-radius: 6px;
		background: var(--surface);
		font-family: inherit;
		font-size: 10.5px;
		color: var(--ink-soft);
	}

	.hint {
		margin: 4px 18px 8px;
		font-size: 12px;
		color: var(--dim);
	}

	.results {
		list-style: none;
		margin: 0;
		padding: 4px 8px 10px;
		overflow-y: auto;
	}

	.results li {
		border-radius: 9px;
	}

	.results button.active {
		background: var(--accent-soft);
	}

	.results button {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		width: 100%;
		min-height: 48px;
		padding: 8px 10px;
		border: 0;
		border-radius: 9px;
		background: transparent;
		color: var(--ink);
		text-align: left;
	}

	.kind {
		flex: none;
		min-width: 42px;
		padding: 2px 6px;
		border-radius: 6px;
		background: var(--surface);
		border: 1px solid var(--line);
		color: var(--ink-soft);
		font-size: 9.5px;
		font-weight: 600;
		letter-spacing: 0.07em;
		text-align: center;
		text-transform: uppercase;
	}

	.kind.flag {
		border-color: transparent;
		background: var(--accent);
		color: var(--accent-contrast);
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.label {
		font-size: 13px;
		font-weight: 600;
	}

	.sublabel {
		font-size: 11.5px;
		color: var(--ink-soft);
	}

	.empty {
		padding: 16px 10px;
		font-size: 13px;
		color: var(--ink-soft);
	}
</style>
