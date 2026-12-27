<script lang="ts">
	import { onMount } from 'svelte';
	import type { FlagIndexEntry, Provenance } from '../flags/types';
	import { readCompletedFlags } from '../progress';
	import FlagPreview from './FlagPreview.svelte';
	import Icon from './Icon.svelte';
	import { previewFaviconHref } from '../render/preview';
	import { strings } from './strings';
	import { accentStyle, themeStyle, themeTokens, type ThemeName } from './theme';

	let { entries }: { entries: FlagIndexEntry[] } = $props();

	const themeStorageKey = 'flag-visualizer-theme';
	let themeName = $state<ThemeName>('light');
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

<main class="gallery-page" style={themeStyle(themeName)}>
	<header class="gallery-head">
		<div class="titles">
			<h1>{strings.gallery.title}</h1>
			<p class="lead">{strings.gallery.subtitle}</p>
		</div>
		<button
			type="button"
			class="theme-button"
			aria-label={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
			title={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
			onclick={toggleTheme}
		>
			<Icon name={themeName === 'dark' ? 'light' : 'dark'} />
		</button>
	</header>

	<section class="grid" aria-label={strings.gallery.title}>
		{#each entries as entry (entry.id)}
			<a
				class="card"
				href={`/flags/${entry.id}`}
				aria-label={strings.gallery.openFlag(entry.title)}
				style={accentStyle(themeName, entry)}
			>
				<div class="preview" style={`view-transition-name: flag-preview-${entry.id}`}>
					<FlagPreview preview={entry.preview} palette={entry.palette} />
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

	.preview :global(.flag-preview) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		max-height: 150px;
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

		.gallery-head {
			margin-bottom: 18px;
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
