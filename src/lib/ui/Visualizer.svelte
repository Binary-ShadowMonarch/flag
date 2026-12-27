<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { Flag } from '../flags/types';
	import { FlagPlayer } from '../player/player.svelte';
	import { stepIndexFromParam, stepParamFromIndex } from '../player/url';
	import { buildTimeline } from '../player/timeline';
	import FlagCanvas from '../render/FlagCanvas.svelte';
	import { renderFlagSvg } from '../export/svg';
	import { flagFaviconHref } from '../render/favicon';
	import {
		canvasToPngBlob,
		downloadBlob,
		downloadTextFile,
		exportFileName
	} from '../export/download';
	import AboutPanel from './AboutPanel.svelte';
	import Dialog from './Dialog.svelte';
	import Icon from './Icon.svelte';
	import SettingsPanel from './SettingsPanel.svelte';
	import StepCard from './StepCard.svelte';
	import StepRail from './StepRail.svelte';
	import Transport from './Transport.svelte';
	import { markFlagCompleted } from '../progress';
	import { strings } from './strings';
	import { themeCanvas, themeStyle, themeTokens, type ThemeName } from './theme';

	let { flag }: { flag: Flag } = $props();

	const themeStorageKey = 'flag-visualizer-theme';

	// Keep the first client render identical to the prerendered default, then
	// apply ?step=, saved theme and motion preferences in onMount.
	const initialFlag = untrack(() => flag);
	const player = new FlagPlayer(initialFlag, { stepIndex: 0, progress: 0, playing: true });
	const timeline = $derived(buildTimeline(flag));

	let showLabels = $state(true);
	let showGuides = $state(true);
	let autoZoom = $state(false);
	let themeName = $state<ThemeName>('light');
	let settingsOpen = $state(false);
	let aboutOpen = $state(false);
	let stepSheetOpen = $state(false);
	let mounted = $state(false);
	let canvasEl = $state<HTMLCanvasElement | null>(null);

	const currentStep = $derived(flag.steps[player.stepIndex] ?? flag.steps[0]);
	const canvasTheme = $derived(themeCanvas(themeName, flag));
	const metaThemeColor = $derived(themeTokens(themeName, flag)['--panel']);
	const faviconHref = $derived(flagFaviconHref(flag));
	const liveText = $derived(
		currentStep
			? `${strings.canvas.liveOf(currentStep.clause, flag.steps.length, currentStep.title)} ${currentStep.explanation}`
			: ''
	);
	const canvasLabel = $derived(
		currentStep
			? strings.canvas.label(currentStep.clause, flag.steps.length, currentStep.title)
			: flag.copy.title
	);

	const goToStep = (index: number) => {
		player.setStep(index);
	};

	const downloadPng = async () => {
		if (!canvasEl) return;
		const blob = await canvasToPngBlob(canvasEl);
		if (blob) {
			downloadBlob(exportFileName(flag.id, currentStep.clause, 'png'), blob);
		}
	};

	const downloadSvg = () => {
		const svg = renderFlagSvg(flag, player.stepIndex, player.progress, {
			width: 1200,
			box: autoZoom && currentStep.focus ? currentStep.focus : undefined,
			background: canvasTheme.paper,
			showLabels,
			showGuides,
			theme: canvasTheme
		});
		downloadTextFile(
			exportFileName(flag.id, currentStep.clause, 'svg'),
			svg,
			'image/svg+xml;charset=utf-8'
		);
	};

	const onKeydown = (event: KeyboardEvent) => {
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
		if (settingsOpen || aboutOpen || stepSheetOpen) return;

		const target = event.target;
		if (
			target instanceof HTMLElement &&
			target.closest('input, textarea, select, [contenteditable="true"]')
		) {
			return;
		}

		if (event.key === ' ') {
			if (target instanceof HTMLElement && target.closest('button, a, summary, [role="switch"]')) {
				return;
			}
			event.preventDefault();
			player.togglePlay();
			return;
		}

		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			goToStep(player.stepIndex - 1);
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			goToStep(player.stepIndex + 1);
		} else if (event.key === 'Home') {
			event.preventDefault();
			goToStep(0);
		} else if (event.key === 'End') {
			event.preventDefault();
			goToStep(flag.steps.length - 1);
		}
	};

	onMount(() => {
		mounted = true;
		const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		const applyMotion = () => player.setReducedMotion(motionQuery.matches);
		applyMotion();
		motionQuery.addEventListener('change', applyMotion);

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

		const requested = stepIndexFromParam(
			new URL(window.location.href).searchParams.get('step'),
			flag.steps.length
		);
		if (requested !== null) {
			player.seek(requested, 1);
		} else if (motionQuery.matches) {
			player.seek(flag.steps.length - 1, 1);
		}

		window.addEventListener('keydown', onKeydown);
		return () => {
			motionQuery.removeEventListener('change', applyMotion);
			window.removeEventListener('keydown', onKeydown);
		};
	});

	// Keep ?step= in sync with the current clause without adding history entries.
	// Shallow `goto` updates page.shallow/page.state, not page.url, so read the
	// visible URL and keep page.state untracked to avoid a reactive feedback loop.
	$effect(() => {
		if (!browser || !mounted) return;
		const step = stepParamFromIndex(player.stepIndex);
		const url = new URL(window.location.href);
		if (url.searchParams.get('step') === step) return;
		url.searchParams.set('step', step);
		void goto(url, {
			state: untrack(() => page.state),
			shallow: true,
			replace: true
		}).catch(() => {});
	});

	$effect(() => {
		if (!browser || !mounted) return;
		try {
			window.localStorage.setItem(themeStorageKey, themeName);
		} catch {
			// Ignore unavailable storage.
		}
	});

	// Record completion once the viewer actually reaches the finished flag.
	$effect(() => {
		if (!browser || !mounted || !player.atEnd) return;
		markFlagCompleted(flag.id);
	});
</script>

<svelte:head>
	<meta name="theme-color" content={metaThemeColor} />
	<link rel="icon" type="image/svg+xml" href={faviconHref} />
</svelte:head>

<main class="app" style={themeStyle(themeName, flag)}>
	<header class="topbar">
		<div class="palette-stripe" aria-hidden="true">
			{#each Object.values(flag.palette) as entry (entry.name)}
				<span style:background={entry.hex}></span>
			{/each}
		</div>
		<div class="brand">
			<h1>{flag.copy.title}</h1>
			<span class="brand-sub">{flag.copy.subtitle}</span>
		</div>

		<div class="header-actions">
			<a
				class="header-button"
				href="/"
				aria-label={strings.header.gallery}
				title={strings.header.gallery}
			>
				<Icon name="grid" />
			</a>
			<button
				type="button"
				class="steps-trigger"
				aria-haspopup="dialog"
				onclick={() => (stepSheetOpen = true)}
			>
				<Icon name="list" size={18} />
				<span>{strings.header.steps}</span>
				<span class="steps-count">{player.stepIndex + 1}/{flag.steps.length}</span>
			</button>
			<button
				type="button"
				class="header-button"
				aria-label={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
				title={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
				onclick={() => (themeName = themeName === 'dark' ? 'light' : 'dark')}
			>
				<Icon name={themeName === 'dark' ? 'light' : 'dark'} />
			</button>
			<button
				type="button"
				class="header-button"
				aria-label={strings.header.about}
				title={strings.header.about}
				onclick={() => (aboutOpen = true)}
			>
				<Icon name="info" />
			</button>
			<button
				type="button"
				class="header-button"
				aria-label={strings.header.settings}
				title={strings.header.settings}
				onclick={() => (settingsOpen = true)}
			>
				<Icon name="settings" />
			</button>
		</div>
	</header>

	<div class="workspace">
		<aside class="rail-panel" aria-label={strings.rail.title}>
			<StepRail {flag} stepIndex={player.stepIndex} onSelect={goToStep} />
		</aside>

		<section class="stage-panel">
			<div class="stage-frame" style={`view-transition-name: flag-preview-${flag.id}`}>
				<FlagCanvas
					{flag}
					{player}
					{showLabels}
					{showGuides}
					{autoZoom}
					theme={canvasTheme}
					label={canvasLabel}
					bind:canvas={canvasEl}
				/>
			</div>
		</section>

		<aside
			class="card-panel"
			aria-label={strings.stepCard.stepOf(currentStep.clause, flag.steps.length)}
		>
			{#key currentStep.id}
				<StepCard {flag} step={currentStep} />
			{/key}
		</aside>
	</div>

	<footer class="transport-dock">
		<Transport {flag} {player} {timeline} onStep={goToStep} />
	</footer>

	<div class="sr-only" aria-live="polite" aria-atomic="true">{liveText}</div>

	<Dialog bind:open={settingsOpen} labelledBy="settings-title">
		<SettingsPanel
			{player}
			bind:showLabels
			bind:showGuides
			bind:autoZoom
			bind:themeName
			canDownloadPng={canvasEl !== null}
			onDownloadPng={downloadPng}
			onDownloadSvg={downloadSvg}
			onClose={() => (settingsOpen = false)}
		/>
	</Dialog>

	<Dialog bind:open={aboutOpen} labelledBy="about-title">
		<AboutPanel {flag} onClose={() => (aboutOpen = false)} />
	</Dialog>

	<Dialog bind:open={stepSheetOpen} labelledBy="steps-sheet-title" variant="sheet">
		<div class="sheet-head">
			<h2 id="steps-sheet-title">{strings.rail.title}</h2>
			<button
				type="button"
				class="sheet-close"
				aria-label={strings.header.openSteps}
				title={strings.header.openSteps}
				onclick={() => (stepSheetOpen = false)}
			>
				<Icon name="close" />
			</button>
		</div>
		<div class="sheet-body">
			<StepRail
				{flag}
				stepIndex={player.stepIndex}
				onSelect={(index: number) => {
					goToStep(index);
					stepSheetOpen = false;
				}}
			/>
		</div>
	</Dialog>
</main>

<style>
	.app {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		height: 100dvh;
		overflow: hidden;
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

	.topbar {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-width: 0;
		min-height: 64px;
		padding: 8px 14px 10px 20px;
		background: var(--panel-wash);
		border-bottom: 1px solid var(--line);
	}

	.palette-stripe {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		height: 4px;
		overflow: hidden;
	}

	.palette-stripe span {
		flex: 1;
	}

	.brand {
		display: flex;
		align-items: baseline;
		gap: 12px;
		min-width: 0;
	}

	h1 {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.brand-sub {
		padding-left: 12px;
		border-left: 1px solid var(--line-strong);
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-soft);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 2px;
		flex: none;
	}

	.header-button,
	.steps-trigger,
	.sheet-close {
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 10px;
		background: transparent;
		color: var(--ink);
		text-decoration: none;
	}

	.header-button:hover,
	.sheet-close:hover {
		background: var(--accent-soft);
	}

	.steps-trigger {
		display: none;
		grid-auto-flow: column;
		align-items: center;
		gap: 7px;
		width: auto;
		padding: 0 10px;
		margin-right: 2px;
		border-color: var(--line-strong);
		background: var(--surface);
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
	}

	.steps-trigger:hover {
		background: var(--accent-soft);
	}

	.steps-count {
		color: var(--ink-soft);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}

	.workspace {
		display: grid;
		grid-template-columns: 224px minmax(0, 1fr) 332px;
		min-height: 0;
		min-width: 0;
	}

	.rail-panel {
		min-height: 0;
		overflow: hidden;
		background: var(--panel-wash);
		border-right: 1px solid var(--line);
	}

	.stage-panel {
		position: relative;
		min-width: 0;
		min-height: 0;
		padding: 18px;
		background-color: var(--paper-wash);
		background-image:
			linear-gradient(var(--grid-line) 1px, transparent 1px),
			linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
		background-size: 22px 22px;
		background-position: -1px -1px;
	}

	.stage-frame {
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
		background: var(--paper);
		box-shadow: var(--shadow);
	}

	.card-panel {
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--panel-wash);
		border-left: 1px solid var(--line);
	}

	.transport-dock {
		border-top: 1px solid var(--line-strong);
		background: var(--surface);
	}

	.sheet-head {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 10px 8px 20px;
		background: var(--surface);
		border-bottom: 1px solid var(--line);
	}

	.sheet-head h2 {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.sheet-body {
		min-height: 0;
	}

	@media (max-width: 1120px) and (min-width: 900px) {
		.workspace {
			grid-template-columns: 200px minmax(0, 1fr) 288px;
		}

		.stage-panel {
			padding: 12px;
		}
	}

	@media (max-width: 899px) {
		.topbar {
			min-height: 56px;
			padding: 6px 8px 6px 14px;
		}

		h1 {
			font-size: 1rem;
		}

		.brand-sub {
			display: none;
		}

		.steps-trigger {
			display: inline-grid;
		}

		.workspace {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: 52dvh minmax(0, 1fr);
		}

		.rail-panel {
			display: none;
		}

		.stage-panel {
			padding: 10px 12px;
			border-bottom: 1px solid var(--line);
		}

		.card-panel {
			border-left: 0;
		}
	}

	@media (max-width: 520px) {
		.brand-sub {
			display: none;
		}

		.steps-trigger {
			padding: 0 8px;
			gap: 5px;
		}
	}

	@media (max-width: 390px) {
		.steps-trigger {
			padding: 0 8px;
			gap: 5px;
			font-size: 12px;
		}

		.workspace {
			grid-template-rows: 50dvh minmax(0, 1fr);
		}
	}
</style>
