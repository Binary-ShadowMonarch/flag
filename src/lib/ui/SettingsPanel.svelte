<script lang="ts">
	import type { FlagPlayer, PlayerSpeed } from '../player/player.svelte';
	import { PLAYER_SPEEDS } from '../player/player.svelte';
	import { TINT_LEVELS, type ThemeName, type TintLevel } from './theme';
	import Icon from './Icon.svelte';
	import { strings } from './strings';

	let {
		player,
		showLabels = $bindable(true),
		showGuides = $bindable(true),
		autoZoom = $bindable(false),
		themeName = $bindable<ThemeName>('light'),
		tintLevel = $bindable<TintLevel>('standard'),
		canDownloadPng = false,
		onDownloadPng,
		onDownloadSvg,
		onClose
	}: {
		player: FlagPlayer;
		showLabels?: boolean;
		showGuides?: boolean;
		autoZoom?: boolean;
		themeName?: ThemeName;
		tintLevel?: TintLevel;
		canDownloadPng?: boolean;
		onDownloadPng: () => void;
		onDownloadSvg: () => void;
		onClose: () => void;
	} = $props();

	const speedLabels: Record<PlayerSpeed, string> = {
		0.5: strings.settings.speedSlow,
		1: strings.settings.speedNormal,
		2: strings.settings.speedFast
	};
</script>

<div class="settings">
	<header class="panel-head">
		<h2 id="settings-title">{strings.settings.title}</h2>
		<button
			type="button"
			class="icon-button"
			aria-label={strings.settings.close}
			title={strings.settings.close}
			onclick={onClose}
		>
			<Icon name="close" />
		</button>
	</header>

	<div class="panel-body">
		<section class="group" aria-labelledby="speed-label">
			<h3 id="speed-label">{strings.settings.speed}</h3>
			<div class="segmented" role="group" aria-labelledby="speed-label">
				{#each PLAYER_SPEEDS as speed (speed)}
					<button
						type="button"
						class={{ active: player.speed === speed }}
						aria-pressed={player.speed === speed}
						onclick={() => player.setSpeed(speed)}
					>
						{speedLabels[speed]}
					</button>
				{/each}
			</div>
		</section>

		<section class="toggles" aria-label={strings.settings.title}>
			<button
				type="button"
				class="toggle-row"
				role="switch"
				aria-checked={showLabels}
				onclick={() => (showLabels = !showLabels)}
			>
				<span class="toggle-text">
					<span class="toggle-title">{strings.settings.showLabels}</span>
					<span class="toggle-hint">{strings.settings.showLabelsHint}</span>
				</span>
				<span class="switch" aria-hidden="true"></span>
			</button>

			<button
				type="button"
				class="toggle-row"
				role="switch"
				aria-checked={showGuides}
				onclick={() => (showGuides = !showGuides)}
			>
				<span class="toggle-text">
					<span class="toggle-title">{strings.settings.showGuides}</span>
					<span class="toggle-hint">{strings.settings.showGuidesHint}</span>
				</span>
				<span class="switch" aria-hidden="true"></span>
			</button>

			<button
				type="button"
				class="toggle-row"
				role="switch"
				aria-checked={autoZoom}
				onclick={() => (autoZoom = !autoZoom)}
			>
				<span class="toggle-text">
					<span class="toggle-title">{strings.settings.autoZoom}</span>
					<span class="toggle-hint">{strings.settings.autoZoomHint}</span>
				</span>
				<span class="switch" aria-hidden="true"></span>
			</button>
		</section>

		<section class="group" aria-labelledby="theme-label">
			<h3 id="theme-label">{strings.settings.theme}</h3>
			<div class="segmented" role="group" aria-labelledby="theme-label">
				<button
					type="button"
					class={{ active: themeName === 'light' }}
					aria-pressed={themeName === 'light'}
					onclick={() => (themeName = 'light')}
				>
					<Icon name="light" size={16} />
					{strings.settings.themeLight}
				</button>
				<button
					type="button"
					class={{ active: themeName === 'dark' }}
					aria-pressed={themeName === 'dark'}
					onclick={() => (themeName = 'dark')}
				>
					<Icon name="dark" size={16} />
					{strings.settings.themeDark}
				</button>
			</div>
		</section>

		<section class="group" aria-labelledby="tint-label">
			<h3 id="tint-label">{strings.settings.accentTint}</h3>
			<p class="group-hint">{strings.settings.accentTintHint}</p>
			<div class="segmented" role="group" aria-labelledby="tint-label">
				{#each Object.keys(TINT_LEVELS) as level (level)}
					<button
						type="button"
						class={{ active: tintLevel === level }}
						aria-pressed={tintLevel === level}
						onclick={() => (tintLevel = level as TintLevel)}
					>
						{strings.settings[
							`tint${level.charAt(0).toUpperCase()}${level.slice(1)}` as keyof typeof strings.settings
						]}
					</button>
				{/each}
			</div>
		</section>

		<button
			type="button"
			class="replay-button"
			onclick={() => {
				player.replay();
				onClose();
			}}
		>
			<span class="replay-icon"><Icon name="replay" size={18} /></span>
			<span class="toggle-text">
				<span class="toggle-title">{strings.settings.replay}</span>
				<span class="toggle-hint">{strings.settings.replayHint}</span>
			</span>
		</button>

		<section class="group" aria-labelledby="export-label">
			<h3 id="export-label">{strings.settings.exportTitle}</h3>
			<div class="export-grid">
				<button
					type="button"
					class="export-button"
					disabled={!canDownloadPng}
					title={canDownloadPng
						? strings.settings.downloadPngHint
						: strings.settings.pngUnavailable}
					onclick={onDownloadPng}
				>
					<Icon name="download" size={18} />
					<span>{strings.settings.downloadPng}</span>
				</button>
				<button
					type="button"
					class="export-button"
					title={strings.settings.downloadSvgHint}
					onclick={onDownloadSvg}
				>
					<Icon name="download" size={18} />
					<span>{strings.settings.downloadSvg}</span>
				</button>
			</div>
		</section>
	</div>
</div>

<style>
	.settings {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.panel-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 10px 10px 20px;
		border-bottom: 1px solid var(--line);
	}

	h2 {
		margin: 0;
		font-size: 1.125rem;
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
		padding: 4px 20px 22px;
		overflow-y: auto;
	}

	.group {
		margin-top: 16px;
	}

	.group-hint {
		margin: -3px 0 8px;
		font-size: 12px;
		line-height: 1.45;
		color: var(--ink-soft);
	}

	h3 {
		margin: 0 0 8px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.segmented {
		display: flex;
		gap: 3px;
		padding: 3px;
		border: 1px solid var(--line-strong);
		border-radius: 11px;
		background: var(--panel);
	}

	.segmented button {
		flex: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 10px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--ink-soft);
		font-size: 13.5px;
		font-weight: 500;
	}

	.segmented button:hover {
		color: var(--ink);
		background: var(--accent-soft);
	}

	.segmented button.active {
		background: var(--accent);
		color: var(--accent-contrast);
	}

	.toggles {
		margin-top: 14px;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}

	.toggle-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		width: 100%;
		min-height: 58px;
		padding: 8px 0;
		border: 0;
		background: transparent;
		color: var(--ink);
		text-align: left;
	}

	.toggle-row + .toggle-row {
		border-top: 1px solid var(--line);
	}

	.toggle-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.toggle-title {
		font-size: 14px;
		font-weight: 500;
		line-height: 1.3;
	}

	.toggle-hint {
		font-size: 12px;
		line-height: 1.4;
		color: var(--ink-soft);
	}

	.switch {
		position: relative;
		flex: none;
		width: 40px;
		height: 24px;
		border-radius: 999px;
		border: 1px solid var(--line-strong);
		background: var(--panel);
		transition:
			background-color 140ms ease,
			border-color 140ms ease;
	}

	.switch::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--dim);
		transition: transform 140ms ease;
	}

	.toggle-row[aria-checked='true'] .switch {
		background: var(--accent);
		border-color: var(--accent);
	}

	.toggle-row[aria-checked='true'] .switch::after {
		background: var(--accent-contrast);
		transform: translateX(16px);
	}

	.replay-button {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: 58px;
		margin-top: 16px;
		padding: 8px 14px;
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		background: var(--surface);
		color: var(--ink);
		text-align: left;
	}

	.replay-button:hover {
		background: var(--accent-soft);
		border-color: var(--accent);
	}

	.replay-icon {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-ink);
	}

	.export-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}

	.export-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		min-height: 46px;
		padding: 0 10px;
		border: 1px solid var(--line-strong);
		border-radius: 11px;
		background: var(--surface);
		color: var(--ink);
		font-size: 13px;
		font-weight: 500;
	}

	.export-button:hover:not(:disabled) {
		background: var(--accent-soft);
		border-color: var(--accent);
	}

	.export-button:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}

	@media (prefers-reduced-motion: reduce) {
		.switch,
		.switch::after {
			transition: none;
		}
	}
</style>
