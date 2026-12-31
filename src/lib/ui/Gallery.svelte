<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import type { FlagIndexEntry, Provenance, Region } from '../flags/types';
	import { sourceSearchText } from '../flags/sources';
	import { load } from '../flags/registry';
	import { buildTimeline, locateTime } from '../player/timeline';
	import { readCompletedFlags } from '../progress';
	import FlagPreview from './FlagPreview.svelte';
	import Icon from './Icon.svelte';
	import { previewFaviconHref } from '../render/preview';
	import { openCommandPalette } from './palette';
	import { strings } from './strings';
	import {
		TINT_LEVELS,
		TINT_STORAGE_KEY,
		accentStyle,
		themeCanvas,
		themeStyle,
		themeTokens,
		type ThemeName,
		type TintLevel
	} from './theme';

	let { entries }: { entries: FlagIndexEntry[] } = $props();

	const themeStorageKey = 'flag-visualizer-theme';
	let themeName = $state<ThemeName>('light');
	let tintLevel = $state<TintLevel>('standard');
	const tintFactor = $derived(TINT_LEVELS[tintLevel]);
	let completed = $state<string[]>([]);
	let mounted = $state(false);

	onMount(() => {
		mounted = true;
		completed = readCompletedFlags();
		try {
			const saved = window.localStorage.getItem(themeStorageKey);
			if (saved === 'light' || saved === 'dark') {
				themeName = saved;
			} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
				themeName = 'dark';
			}
			const savedTint = window.localStorage.getItem(TINT_STORAGE_KEY);
			if (savedTint === 'subtle' || savedTint === 'standard' || savedTint === 'strong') {
				tintLevel = savedTint;
			}
		} catch {
			// Storage can be unavailable in private or embedded contexts.
		}
	});

	const toggleTheme = () => {
		themeName = themeName === 'dark' ? 'light' : 'dark';
		try {
			window.localStorage.setItem(themeStorageKey, themeName);
		} catch {
			// Ignore unavailable storage.
		}
	};

	const regions: Region[] = ['asia', 'europe', 'africa', 'americas', 'oceania'];
	let query = $state('');
	let region = $state<'all' | Region>('all');
	let difficulty = $state<'all' | 1 | 2 | 3>('all');
	let sort = $state<'alphabetical' | 'difficulty'>('alphabetical');
	const hasFilters = $derived(
		query.trim().length > 0 || region !== 'all' || difficulty !== 'all' || sort !== 'alphabetical'
	);
	const clearFilters = () => {
		query = '';
		region = 'all';
		difficulty = 'all';
		sort = 'alphabetical';
	};

	const filteredEntries = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		const list = entries.filter((entry) => {
			if (region !== 'all' && entry.meta.region !== region) return false;
			if (difficulty !== 'all' && entry.meta.difficulty !== difficulty) return false;
			if (!needle) return true;
			const haystack = [
				entry.title,
				entry.subtitle,
				entry.meta.country,
				entry.meta.officialName,
				sourceSearchText(entry.meta)
			]
				.join(' ')
				.toLowerCase();
			return haystack.includes(needle);
		});
		return [...list].sort((a, b) => {
			if (sort === 'difficulty' && a.meta.difficulty !== b.meta.difficulty) {
				return a.meta.difficulty - b.meta.difficulty;
			}
			return a.title.localeCompare(b.title);
		});
	});

	let hoveredId = $state<string | null>(null);
	let hoverSvg = $state<string | null>(null);
	let hoverFrame = 0;
	let hoverToken = 0;

	const cancelHoverFrame = () => {
		if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(hoverFrame);
	};

	const stopHoverPreview = () => {
		hoverToken++;
		cancelHoverFrame();
		hoveredId = null;
		hoverSvg = null;
	};

	const startHoverPreview = async (entry: FlagIndexEntry) => {
		if (typeof window === 'undefined') return;
		if (!window.matchMedia('(hover: hover)').matches) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		stopHoverPreview();
		const token = hoverToken;
		hoveredId = entry.id;
		const flag = await load(entry.id);
		if (!flag || token !== hoverToken) return;
		const timeline = buildTimeline(flag);
		const duration = Math.min(2000, timeline.totalMs);
		if (duration <= 0) return;
		const { renderFlagSvg } = await import('../export/svg');
		if (token !== hoverToken) return;
		const started = performance.now();
		let lastPaint = 0;
		const paint = (now: number) => {
			if (token !== hoverToken) return;
			if (now - lastPaint >= 33) {
				lastPaint = now;
				const elapsed = (now - started) % duration;
				const position = locateTime(timeline, elapsed);
				const svg = renderFlagSvg(flag, position.stepIndex, position.progress, {
					width: 320,
					showLabels: false,
					showGuides: true,
					theme: themeCanvas(themeName, entry)
				});
				hoverSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
			}
			hoverFrame = requestAnimationFrame(paint);
		};
		hoverFrame = requestAnimationFrame(paint);
	};

	onDestroy(() => {
		cancelHoverFrame();
	});

	const provenanceLabel = (value: Provenance) => strings.provenance[value];
	const metaThemeColor = $derived(themeTokens(themeName)['--panel']);
	const faviconHref = $derived(
		entries[0] ? previewFaviconHref(entries[0].preview, entries[0].palette) : ''
	);
</script>

<svelte:head>
	<meta name="theme-color" content={metaThemeColor} />
	{#if faviconHref}
		<link rel="icon" type="image/svg+xml" href={faviconHref} />
	{/if}
</svelte:head>

<main
	id="main-content"
	class="gallery-page"
	data-testid="gallery-page"
	style={themeStyle(themeName, undefined, tintFactor)}
>
	<header class="gallery-head">
		<div class="titles">
			<h1>{strings.gallery.title}</h1>
			<p class="lead">{strings.gallery.subtitle}</p>
		</div>
		<div class="head-actions">
			<button
				type="button"
				class="palette-button"
				aria-label={strings.commandPalette.title}
				title={`${strings.commandPalette.title} (${strings.commandPalette.openKey})`}
				onclick={openCommandPalette}
			>
				<Icon name="search" size={18} />
				<span>{strings.commandPalette.trigger}</span>
				<kbd>{strings.commandPalette.openKey}</kbd>
			</button>
			<button
				type="button"
				class="theme-button"
				aria-label={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
				title={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
				onclick={toggleTheme}
			>
				<Icon name={themeName === 'dark' ? 'light' : 'dark'} />
			</button>
		</div>
	</header>

	<div class="filters" role="search" aria-label={strings.gallery.searchLabel}>
		<label class="search-field">
			<span class="sr-only">{strings.gallery.searchLabel}</span>
			<Icon name="search" size={17} />
			<input
				type="search"
				bind:value={query}
				placeholder={strings.gallery.searchPlaceholder}
				autocomplete="off"
			/>
		</label>
		<label class="select-field">
			<span>{strings.gallery.regionLabel}</span>
			<select bind:value={region}>
				<option value="all">{strings.gallery.allRegions}</option>
				{#each regions as item (item)}
					<option value={item}>{strings.gallery.regions[item]}</option>
				{/each}
			</select>
		</label>
		<label class="select-field">
			<span>{strings.gallery.difficultyLabel}</span>
			<select bind:value={difficulty}>
				<option value="all">{strings.gallery.allDifficulties}</option>
				<option value={1}>1 / 3</option>
				<option value={2}>2 / 3</option>
				<option value={3}>3 / 3</option>
			</select>
		</label>
		<label class="select-field">
			<span>{strings.gallery.sortLabel}</span>
			<select bind:value={sort}>
				<option value="alphabetical">{strings.gallery.sortAlphabetical}</option>
				<option value="difficulty">{strings.gallery.sortDifficulty}</option>
			</select>
		</label>
		<span class="result-count" aria-live="polite">
			{strings.gallery.results(filteredEntries.length)}
		</span>
		{#if hasFilters}
			<button type="button" class="clear-button" onclick={clearFilters}>
				{strings.gallery.clearFilters}
			</button>
		{/if}
	</div>
	<section class="grid" aria-label={strings.gallery.title}>
		{#each filteredEntries as entry (entry.id)}
			<a
				class="card"
				href={`/flags/${entry.id}`}
				style={accentStyle(themeName, entry, tintFactor)}
				onpointerenter={() => startHoverPreview(entry)}
				onpointerleave={stopHoverPreview}
				onfocus={() => startHoverPreview(entry)}
				onblur={stopHoverPreview}
			>
				<div class="preview" style={`view-transition-name: flag-preview-${entry.id}`}>
					{#if hoveredId === entry.id && hoverSvg}
						<img class="flag-preview hover-preview" src={hoverSvg} alt="" draggable="false" />
					{:else}
						<FlagPreview preview={entry.galleryPreview ?? entry.preview} palette={entry.palette} />
					{/if}
					{#if mounted && completed.includes(entry.id)}
						<span
							class="done"
							title={strings.gallery.completed}
							aria-label={strings.gallery.completed}
						>
							<Icon name="check" size={15} />
						</span>
					{/if}
				</div>
				<div class="body">
					<div class="head-row">
						<h2>{entry.title}</h2>
						<span class="badge {entry.meta.provenance}">
							{provenanceLabel(entry.meta.provenance)}
						</span>
					</div>
					<p class="official">{entry.meta.officialName}</p>
					<p class="subtitle">{entry.subtitle}</p>
					<div class="meta">
						<span
							class="difficulty"
							aria-label={strings.gallery.difficulty(entry.meta.difficulty)}
							title={strings.gallery.difficulty(entry.meta.difficulty)}
						>
							{#each [1, 2, 3] as level (level)}
								<span class={level <= entry.meta.difficulty ? 'dot filled' : 'dot'}></span>
							{/each}
							<span class="difficulty-text">
								{strings.gallery.difficulty(entry.meta.difficulty)}
							</span>
						</span>
						<span class="steps">{strings.gallery.steps(entry.stepCount)}</span>
					</div>
				</div>
			</a>
		{/each}
		{#if filteredEntries.length === 0}
			<p class="no-results">{strings.gallery.noResults}</p>
		{/if}
	</section>
</main>

<style>
	.gallery-page {
		min-height: 100dvh;
		padding: clamp(20px, 4vw, 48px);
		background: var(--paper-wash);
		color: var(--ink);
		transition:
			--accent 400ms ease,
			--accent-ink 400ms ease,
			--accent-contrast 400ms ease,
			--accent-soft 400ms ease,
			--accent-ring 400ms ease,
			--panel-wash 400ms ease,
			--paper-wash 400ms ease;
	}

	.gallery-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		max-width: 1180px;
		margin: 0 auto 28px;
	}

	.titles {
		min-width: 0;
	}

	h1 {
		margin: 0;
		font-size: clamp(1.6rem, 1.2rem + 1.6vw, 2.4rem);
		line-height: 1.1;
		font-weight: 600;
		letter-spacing: -0.025em;
	}

	.lead {
		margin: 10px 0 0;
		max-width: 62ch;
		font-size: 0.95rem;
		line-height: 1.55;
		color: var(--ink-soft);
	}

	.head-actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: none;
	}

	.palette-button {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		padding: 0 10px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink-soft);
		font-size: 12.5px;
		font-weight: 500;
	}

	.palette-button:hover {
		background: var(--accent-soft);
		color: var(--ink);
	}

	.palette-button kbd {
		padding: 1px 5px;
		border: 1px solid var(--line);
		border-radius: 5px;
		font-family: inherit;
		font-size: 10px;
		color: var(--dim);
	}

	.theme-button {
		flex: none;
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink);
	}

	.theme-button:hover {
		background: var(--accent-soft);
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 10px 12px;
		max-width: 1180px;
		margin: 0 auto 22px;
	}

	.search-field {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: 1 1 260px;
		min-height: 42px;
		padding: 0 12px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink-soft);
	}

	.search-field input {
		width: 100%;
		min-width: 0;
		padding: 8px 0;
		border: 0;
		outline: none;
		background: transparent;
		color: var(--ink);
		font-size: 13px;
	}

	.search-field:focus-within {
		outline: 2px solid var(--accent-ring);
		outline-offset: 1px;
	}

	.select-field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.select-field select {
		min-height: 42px;
		padding: 6px 28px 6px 10px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink);
		font-size: 13px;
		letter-spacing: 0;
		text-transform: none;
	}

	.clear-button {
		min-height: 42px;
		padding: 0 10px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink-soft);
		font-size: 12px;
		font-weight: 500;
	}

	.clear-button:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--ink);
	}

	.result-count {
		margin-left: auto;
		padding-bottom: 10px;
		font-size: 12px;
		color: var(--ink-soft);
		white-space: nowrap;
	}

	.no-results {
		grid-column: 1 / -1;
		margin: 18px 0;
		color: var(--ink-soft);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
		gap: 20px;
		max-width: 1180px;
		margin: 0 auto;
	}

	.card {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 14px;
		background: var(--surface);
		color: inherit;
		text-decoration: none;
		transition:
			transform 180ms ease,
			border-color 180ms ease,
			box-shadow 180ms ease,
			--accent 400ms ease,
			--accent-ink 400ms ease,
			--accent-contrast 400ms ease,
			--accent-soft 400ms ease,
			--accent-ring 400ms ease,
			--panel-wash 400ms ease,
			--paper-wash 400ms ease;
	}

	.card:hover {
		transform: translateY(-2px);
		border-color: var(--accent);
		box-shadow: var(--shadow);
	}

	.card:focus-visible {
		outline: 3px solid var(--accent-ring);
		outline-offset: 3px;
	}

	.preview {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 190px;
		padding: 20px 24px;
		border-bottom: 1px solid var(--line);
		background: var(--panel-wash);
	}

	.preview :global(.flag-preview),
	.hover-preview {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		max-height: 150px;
		object-fit: contain;
		filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.14));
	}

	.done {
		position: absolute;
		top: 10px;
		right: 10px;
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--accent);
		color: var(--accent-contrast);
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.24);
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 4px;
		padding: 16px 18px 18px;
	}

	.head-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px;
	}

	h2 {
		margin: 0;
		font-size: 1.05rem;
		line-height: 1.25;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.badge {
		flex: none;
		padding: 3px 8px;
		border: 1px solid transparent;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 9.5px;
		font-weight: 600;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.badge.construction-sheet,
	.badge.published {
		border-color: var(--line-strong);
		background: var(--panel);
		color: var(--ink-soft);
	}

	.official {
		margin: 0;
		font-size: 12px;
		color: var(--ink-soft);
	}

	.subtitle {
		margin: 0;
		font-size: 12px;
		color: var(--dim);
	}

	.meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin-top: auto;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		font-size: 11.5px;
		color: var(--ink-soft);
	}

	.difficulty {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-width: 0;
	}

	.dot {
		flex: none;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--line-strong);
	}

	.dot.filled {
		background: var(--accent);
	}

	.difficulty-text {
		margin-left: 4px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.steps {
		flex: none;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 560px) {
		.gallery-page {
			padding: 18px 14px 30px;
		}

		.palette-button span,
		.palette-button kbd {
			display: none;
		}

		.palette-button {
			width: 44px;
			justify-content: center;
			padding: 0;
		}

		.gallery-head {
			margin-bottom: 18px;
		}

		.filters {
			margin-bottom: 16px;
		}

		.select-field {
			flex: 1 1 130px;
		}

		.result-count {
			margin-left: 0;
			padding-bottom: 0;
		}

		.grid {
			gap: 14px;
		}

		.preview {
			height: 164px;
			padding: 16px 20px;
		}

		.preview :global(.flag-preview) {
			max-height: 132px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gallery-page {
			transition: none;
		}

		.card {
			transition: none;
		}

		.card:hover {
			transform: none;
		}
	}
</style>
