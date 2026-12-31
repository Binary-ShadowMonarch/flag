<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { Flag } from '../flags/types';
	import { mainSource } from '../flags/sources';
	import { FlagPlayer } from '../player/player.svelte';
	import { stepIndexFromParam, stepParamFromIndex } from '../player/url';
	import { buildTimeline } from '../player/timeline';
	import FlagCanvas from '../render/FlagCanvas.svelte';
	import { renderFlagSvg } from '../export/svg';
	import { flagFaviconHref } from '../render/favicon';
	import type { CanvasPointInfo } from '../render/types';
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
	import { openCommandPalette } from './palette';
	import { strings } from './strings';
	import {
		TINT_LEVELS,
		TINT_STORAGE_KEY,
		themeCanvas,
		themeStyle,
		themeTokens,
		type ThemeName,
		type TintLevel
	} from './theme';

	let { flag }: { flag: Flag } = $props();

	const themeStorageKey = 'flag-visualizer-theme';

	// Keep the first client render identical to the prerendered default, then
	// apply ?step=, saved theme and motion preferences in onMount.
	const initialFlag = untrack(() => flag);
	const player = new FlagPlayer(initialFlag, { stepIndex: 0, progress: 0, playing: true });
	const timeline = $derived(buildTimeline(flag));

	let showLabels = $state(true);
	let showGuides = $state(true);
	let autoZoom = $state(true);
	let zoom = $state(1);
	let pan = $state({ x: 0, y: 0 });
	let themeName = $state<ThemeName>('light');
	let tintLevel = $state<TintLevel>('standard');
	const tintFactor = $derived(TINT_LEVELS[tintLevel]);
	let settingsOpen = $state(false);
	let aboutOpen = $state(false);
	let stepSheetOpen = $state(false);
	let overflowOpen = $state(false);
	let overflowEl = $state<HTMLDivElement | null>(null);
	let mounted = $state(false);
	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let highlightId = $state<string | null>(null);
	let highlightLabel = $state<string | null>(null);
	let canvasPoint = $state<CanvasPointInfo | null>(null);
	let shareCopied = $state(false);
	let sweepKey = $state(0);
	let shareTimer: ReturnType<typeof setTimeout> | undefined;
	let cardSwipe: { id: number; x: number; y: number } | null = null;

	const currentStep = $derived(flag.steps[player.stepIndex] ?? flag.steps[0]);
	const canvasTheme = $derived(themeCanvas(themeName, flag, tintFactor));
	const metaThemeColor = $derived(themeTokens(themeName, flag, tintFactor)['--panel']);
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
	const adoptedYear = $derived(flag.meta.adopted.slice(0, 4));
	const ratioLabel = $derived.by(() => {
		const format = (value: number) => {
			if (!Number.isFinite(value)) return '—';
			return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(3)));
		};
		return `${format(flag.meta.ratio.w)}:${format(flag.meta.ratio.h)}`;
	});
	const provenanceLabel = $derived(strings.provenance[flag.meta.provenance]);
	const main = $derived(mainSource(flag.meta));

	const goToStep = (index: number) => {
		player.setStep(index);
	};

	const clampZoom = (value: number) => Math.min(8, Math.max(0.5, value));

	const zoomBy = (factor: number) => {
		zoom = clampZoom(zoom * factor);
	};

	const fitStage = () => {
		zoom = 1;
		pan = { x: 0, y: 0 };
	};

	const shareStep = async () => {
		if (!browser) return;
		const url = new URL(window.location.href);
		url.searchParams.set('step', stepParamFromIndex(player.stepIndex));
		const text = url.toString();
		try {
			await navigator.clipboard.writeText(text);
			shareCopied = true;
			if (shareTimer) clearTimeout(shareTimer);
			shareTimer = setTimeout(() => (shareCopied = false), 1800);
		} catch {
			window.prompt(strings.header.share, text);
		}
	};

	const onCardPointerDown = (event: PointerEvent) => {
		if (event.pointerType !== 'touch') return;
		cardSwipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
	};

	const onCardPointerUp = (event: PointerEvent) => {
		if (!cardSwipe || cardSwipe.id !== event.pointerId) return;
		const dx = event.clientX - cardSwipe.x;
		const dy = event.clientY - cardSwipe.y;
		cardSwipe = null;
		if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
			goToStep(player.stepIndex + (dx < 0 ? 1 : -1));
		}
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
		if (overflowOpen) {
			if (event.key === 'Escape') {
				event.preventDefault();
				overflowOpen = false;
				overflowEl?.querySelector<HTMLButtonElement>('.overflow-trigger')?.focus();
			}
			return;
		}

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

		try {
			const savedTint = window.localStorage.getItem(TINT_STORAGE_KEY);
			if (savedTint === 'subtle' || savedTint === 'standard' || savedTint === 'strong') {
				tintLevel = savedTint;
			}
		} catch {
			// Storage can be unavailable in private or embedded contexts.
		}

		const requested = stepIndexFromParam(page.url.searchParams.get('step'), flag.steps.length);
		if (requested !== null) {
			player.seek(requested, 1);
		} else if (motionQuery.matches) {
			player.seek(flag.steps.length - 1, 1);
		}

		const onPointerDown = (event: PointerEvent) => {
			if (!overflowOpen) return;
			const target = event.target;
			if (overflowEl && target instanceof Node && overflowEl.contains(target)) return;
			overflowOpen = false;
		};

		window.addEventListener('keydown', onKeydown);
		window.addEventListener('pointerdown', onPointerDown);
		return () => {
			motionQuery.removeEventListener('change', applyMotion);
			window.removeEventListener('keydown', onKeydown);
			window.removeEventListener('pointerdown', onPointerDown);
			if (shareTimer) clearTimeout(shareTimer);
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
			window.localStorage.setItem(TINT_STORAGE_KEY, tintLevel);
		} catch {
			// Ignore unavailable storage.
		}
	});

	// Record completion and mark it once the viewer reaches the end.
	let wasAtEnd = false;
	$effect(() => {
		if (!browser || !mounted) return;
		const atEnd = player.atEnd;
		if (atEnd && !wasAtEnd) {
			markFlagCompleted(flag.id);
			sweepKey += 1;
		}
		wasAtEnd = atEnd;
	});
</script>

<svelte:head>
	<meta name="theme-color" content={metaThemeColor} />
	<link rel="icon" type="image/svg+xml" href={faviconHref} />
</svelte:head>

<main
	id="main-content"
	class="app"
	data-testid="visualizer-app"
	style={themeStyle(themeName, flag, tintFactor)}
>
	<header class="topbar">
		<div class="brand">
			<div class="brand-title-row">
				<h1>{flag.copy.title}</h1>
				<span class="ratio-chip" title={strings.identity.ratioLabel(ratioLabel)}>{ratioLabel}</span>
				<span class="provenance-badge {flag.meta.provenance}">{provenanceLabel}</span>
			</div>
			<div class="brand-meta">
				<span class="brand-sub">{flag.copy.subtitle}</span>
				<span class="meta-sep" aria-hidden="true">·</span>
				<span>{strings.identity.adopted(adoptedYear)}</span>
				<span class="meta-sep" aria-hidden="true">·</span>
				{#if main}
					<a
						class="source-link"
						href={main.url}
						target="_blank"
						rel="noreferrer"
						title={main.title}
					>
						{strings.identity.source}
					</a>
				{/if}
			</div>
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
				class={{ 'header-button collapsible': true, copied: shareCopied }}
				aria-label={shareCopied ? strings.header.shareCopied : strings.header.share}
				title={shareCopied ? strings.header.shareCopied : strings.header.share}
				onclick={shareStep}
			>
				<Icon name={shareCopied ? 'check' : 'share'} />
			</button>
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
				class="header-button collapsible"
				aria-label={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
				title={themeName === 'dark' ? strings.header.toLight : strings.header.toDark}
				onclick={() => (themeName = themeName === 'dark' ? 'light' : 'dark')}
			>
				<Icon name={themeName === 'dark' ? 'light' : 'dark'} />
			</button>
			<button
				type="button"
				class="header-button collapsible"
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
			<div class="overflow-menu" bind:this={overflowEl}>
				<button
					type="button"
					class="header-button overflow-trigger"
					aria-haspopup="menu"
					aria-expanded={overflowOpen}
					aria-controls="header-overflow-menu"
					aria-label={strings.header.more}
					title={strings.header.more}
					onclick={() => (overflowOpen = !overflowOpen)}
				>
					<Icon name="more" />
				</button>
				{#if overflowOpen}
					<div
						id="header-overflow-menu"
						class="overflow-panel"
						role="menu"
						aria-label={strings.header.menu}
					>
						<button
							type="button"
							class="overflow-item"
							role="menuitem"
							onclick={() => {
								themeName = themeName === 'dark' ? 'light' : 'dark';
								overflowOpen = false;
							}}
						>
							<Icon name={themeName === 'dark' ? 'light' : 'dark'} size={18} />
							<span>{themeName === 'dark' ? strings.header.toLight : strings.header.toDark}</span>
						</button>
						<button
							type="button"
							class="overflow-item"
							role="menuitem"
							onclick={() => {
								overflowOpen = false;
								aboutOpen = true;
							}}
						>
							<Icon name="info" size={18} />
							<span>{strings.header.about}</span>
						</button>
						<button
							type="button"
							class="overflow-item"
							role="menuitem"
							onclick={() => {
								overflowOpen = false;
								void shareStep();
							}}
						>
							<Icon name={shareCopied ? 'check' : 'share'} size={18} />
							<span>{shareCopied ? strings.header.shareCopied : strings.header.share}</span>
						</button>
						{#if main}
							<a
								class="overflow-item"
								role="menuitem"
								href={main.url}
								target="_blank"
								rel="noreferrer"
								onclick={() => (overflowOpen = false)}
							>
								<Icon name="link" size={18} />
								<span>{strings.identity.source}</span>
							</a>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</header>

	<div class="workspace">
		<aside class="rail-panel" aria-label={strings.rail.title}>
			<StepRail {flag} stepIndex={player.stepIndex} onSelect={goToStep} theme={canvasTheme} />
		</aside>

		<section class="stage-panel" aria-label={strings.canvas.livePrefix}>
			<div class="stage-toolbar" role="toolbar" aria-label={strings.stage.toolbar}>
				<button
					type="button"
					class="tool"
					aria-label={strings.commandPalette.title}
					title={`${strings.commandPalette.title} (${strings.commandPalette.openKey})`}
					onclick={openCommandPalette}
				>
					<Icon name="search" size={18} />
				</button>
				<span class="tool-divider" aria-hidden="true"></span>
				<button
					type="button"
					class="tool"
					aria-label={strings.stage.zoomIn}
					title={strings.stage.zoomIn}
					onclick={() => zoomBy(1.25)}
				>
					<Icon name="zoom-in" size={18} />
				</button>
				<button
					type="button"
					class="tool"
					aria-label={strings.stage.zoomOut}
					title={strings.stage.zoomOut}
					onclick={() => zoomBy(1 / 1.25)}
				>
					<Icon name="zoom-out" size={18} />
				</button>
				<button
					type="button"
					class="tool"
					aria-label={strings.stage.fit}
					title={strings.stage.fit}
					onclick={fitStage}
				>
					<Icon name="fit" size={18} />
				</button>
				<span class="tool-divider" aria-hidden="true"></span>
				<button
					type="button"
					class={{ tool: true, active: showLabels }}
					aria-pressed={showLabels}
					aria-label={strings.stage.labels}
					title={strings.stage.labels}
					onclick={() => (showLabels = !showLabels)}
				>
					<Icon name="label" size={18} />
				</button>
				<button
					type="button"
					class={{ tool: true, active: showGuides }}
					aria-pressed={showGuides}
					aria-label={strings.stage.guides}
					title={strings.stage.guides}
					onclick={() => (showGuides = !showGuides)}
				>
					<Icon name="guides" size={18} />
				</button>
			</div>

			<div class="stage-frame" style={`view-transition-name: flag-preview-${flag.id}`}>
				<FlagCanvas
					{flag}
					{player}
					{showLabels}
					{showGuides}
					{autoZoom}
					theme={canvasTheme}
					label={canvasLabel}
					{highlightId}
					{highlightLabel}
					onPointHover={(info: CanvasPointInfo | null) => {
						canvasPoint = info;
					}}
					onPointSelect={(stepIndex: number) => {
						goToStep(stepIndex);
						canvasPoint = null;
					}}
					onSwipe={(direction: 1 | -1) => {
						goToStep(player.stepIndex + direction);
					}}
					bind:zoom
					bind:pan
					bind:canvas={canvasEl}
				/>
				{#if sweepKey > 0 && !player.reducedMotion}
					{#key sweepKey}
						<div class="finish-sweep" aria-hidden="true"></div>
					{/key}
				{/if}
			</div>

			{#if canvasPoint}
				<div class="point-tip" role="status">
					<p class="point-tip-head">
						<span class="point-chip-lg">{canvasPoint.label}</span>
						{strings.stage.pointDefined(
							flag.steps[canvasPoint.stepIndex].clause,
							canvasPoint.title
						)}
					</p>
					<p class="point-tip-body">{canvasPoint.explanation}</p>
					<p class="point-tip-hint">{strings.stage.pointHint}</p>
				</div>
			{/if}
		</section>

		<aside
			class="card-panel"
			aria-label={strings.stepCard.stepOf(currentStep.clause, flag.steps.length)}
			onpointerdown={onCardPointerDown}
			onpointerup={onCardPointerUp}
			onpointercancel={() => (cardSwipe = null)}
		>
			<div class="sheet-handle" aria-hidden="true"><span></span></div>
			{#key currentStep.id}
				<StepCard
					{flag}
					step={currentStep}
					onHoverPrimitive={(id: string | null) => {
						highlightId = id;
					}}
					onHoverLabel={(label: string | null) => {
						highlightLabel = label;
					}}
				/>
			{/key}
		</aside>
	</div>

	<footer class="transport-dock">
		<Transport {flag} {player} {timeline} onStep={goToStep} />
	</footer>

	<div class="sr-only" aria-live="polite" aria-atomic="true">{liveText}</div>
	<div class="sr-only" aria-live="polite">{shareCopied ? strings.header.shareCopied : ''}</div>

	<Dialog bind:open={settingsOpen} labelledBy="settings-title">
		<SettingsPanel
			{player}
			bind:showLabels
			bind:showGuides
			bind:autoZoom
			bind:themeName
			bind:tintLevel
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
				theme={canvasTheme}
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
		z-index: 20;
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

	.brand {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		min-width: 0;
		overflow: hidden;
	}

	.brand-title-row {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		max-width: 100%;
	}

	h1 {
		min-width: 0;
		margin: 0;
		overflow: hidden;
		font-size: 1.0625rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.ratio-chip {
		flex: none;
		padding: 1px 6px;
		border: 1px solid var(--line-strong);
		border-radius: 6px;
		background: var(--surface);
		color: var(--ink-soft);
		font-size: 10.5px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.provenance-badge {
		flex: none;
		padding: 2px 7px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 9px;
		font-weight: 600;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.provenance-badge.construction-sheet,
	.provenance-badge.published {
		border: 1px solid var(--line-strong);
		background: var(--panel);
		color: var(--ink-soft);
	}

	.brand-meta {
		display: flex;
		align-items: center;
		gap: 7px;
		min-width: 0;
		font-size: 11px;
		color: var(--ink-soft);
		white-space: nowrap;
		overflow: hidden;
	}

	.brand-sub {
		font-size: 10.5px;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.meta-sep {
		color: var(--dim);
	}

	.brand-meta .source-link {
		color: var(--accent-ink);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 2px;
		flex: none;
	}

	.overflow-menu {
		position: relative;
		display: none;
	}

	.overflow-panel {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		z-index: 30;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 236px;
		padding: 6px;
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		background: var(--surface);
		box-shadow: var(--shadow);
	}

	.overflow-item {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		padding: 0 10px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--ink);
		font-size: 13px;
		font-weight: 500;
		text-align: left;
		text-decoration: none;
		white-space: nowrap;
	}

	.overflow-item:hover,
	.overflow-item:focus-visible {
		background: var(--accent-soft);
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
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		gap: 10px;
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

	.finish-sweep {
		position: absolute;
		inset: 0;
		z-index: 2;
		pointer-events: none;
		overflow: hidden;
	}

	.finish-sweep::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			115deg,
			transparent 32%,
			color-mix(in srgb, var(--accent) 30%, transparent) 48%,
			transparent 64%
		);
		transform: translateX(-120%);
		animation: finish-sweep 900ms ease-out forwards;
	}

	@keyframes finish-sweep {
		to {
			transform: translateX(120%);
		}
	}

	.stage-toolbar {
		z-index: 3;
		display: flex;
		align-items: center;
		justify-self: end;
		gap: 2px;
		max-width: 100%;
		padding: 3px;
		border: 1px solid var(--line-strong);
		border-radius: 11px;
		background: var(--surface);
		box-shadow: var(--shadow);
	}

	.tool {
		display: inline-grid;
		place-items: center;
		width: 34px;
		height: 34px;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 8px;
		background: transparent;
		color: var(--ink-soft);
	}

	.tool:hover {
		background: var(--accent-soft);
		color: var(--ink);
	}

	.tool.active {
		border-color: var(--line);
		background: var(--accent-soft);
		color: var(--accent-ink);
	}

	.tool-divider {
		width: 1px;
		height: 22px;
		margin: 0 3px;
		background: var(--line-strong);
	}

	.point-tip {
		position: absolute;
		left: 28px;
		bottom: 28px;
		z-index: 4;
		max-width: min(360px, calc(100% - 56px));
		margin: 0;
		padding: 10px 12px;
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
		pointer-events: none;
		font-size: 12.5px;
		line-height: 1.5;
	}

	.point-tip-head {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0 0 4px;
		font-weight: 600;
	}

	.point-chip-lg {
		display: inline-grid;
		place-items: center;
		min-width: 26px;
		height: 26px;
		padding: 0 6px;
		border-radius: 7px;
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 12px;
		font-weight: 600;
	}

	.point-tip-body {
		margin: 0;
		color: var(--ink-soft);
	}

	.point-tip-hint {
		margin: 6px 0 0;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--dim);
	}

	.stage-frame {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
		background: var(--paper);
		box-shadow: var(--shadow);
	}

	.card-panel {
		position: relative;
		touch-action: pan-y;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--panel-wash);
		border-left: 1px solid var(--line);
	}

	.sheet-handle {
		display: none;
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
			padding: 6px 6px 8px 12px;
		}

		h1 {
			font-size: 0.98rem;
		}

		.brand-sub {
			display: none;
		}

		.brand-meta {
			font-size: 10px;
			gap: 5px;
		}

		.meta-sep {
			display: none;
		}

		.header-button,
		.steps-trigger,
		.sheet-close {
			width: 38px;
			height: 38px;
		}

		.steps-trigger {
			display: inline-grid;
			width: auto;
			padding: 0 7px;
		}

		.steps-trigger span:not(.steps-count) {
			display: none;
		}

		.workspace {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: 52dvh minmax(0, 1fr);
		}

		.rail-panel {
			display: none;
		}

		.stage-panel {
			gap: 6px;
			padding: 8px 10px 18px;
			border-bottom: 1px solid var(--line);
		}

		.stage-toolbar {
			justify-self: end;
			max-width: 100%;
		}

		.tool {
			width: 32px;
			height: 32px;
		}

		.point-tip {
			left: 16px;
			bottom: 24px;
			max-width: calc(100% - 32px);
		}

		.card-panel {
			border-left: 0;
			border-radius: 18px 18px 0 0;
			margin-top: -12px;
			padding-top: 6px;
			box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.26);
			z-index: 2;
		}

		.sheet-handle {
			display: flex;
			justify-content: center;
			padding: 2px 0 6px;
		}

		.sheet-handle span {
			width: 38px;
			height: 4px;
			border-radius: 999px;
			background: var(--line-strong);
		}
	}

	@media (max-width: 599px) {
		.ratio-chip,
		.provenance-badge {
			display: none;
		}

		.header-actions {
			gap: 0;
		}

		.header-button {
			width: 40px;
			height: 40px;
		}

		.steps-trigger {
			width: auto;
			min-width: 40px;
			height: 40px;
			padding: 0 8px;
			gap: 4px;
		}

		.header-button.collapsible,
		.brand-meta .source-link {
			display: none;
		}

		.overflow-menu {
			display: block;
		}
	}

	@media (max-width: 520px) {
		.brand-sub {
			display: none;
		}
	}

	@media (max-width: 390px) {
		.steps-trigger {
			padding: 0 7px;
			gap: 4px;
			font-size: 12px;
		}

		.workspace {
			grid-template-rows: 50dvh minmax(0, 1fr);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.app {
			transition: none;
		}
	}
</style>
