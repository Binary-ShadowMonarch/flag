<script lang="ts">
	import type { Flag } from '../flags/types';
	import Icon from './Icon.svelte';
	import { strings } from './strings';

	let { flag, onClose }: { flag: Flag; onClose: () => void } = $props();
</script>

<div class="about">
	<header class="panel-head">
		<h2 id="about-title">{strings.about.title}</h2>
		<button
			type="button"
			class="icon-button"
			aria-label={strings.about.close}
			title={strings.about.close}
			onclick={onClose}
		>
			<Icon name="close" />
		</button>
	</header>

	<div class="panel-body">
		<p class="intro">{flag.copy.about.intro}</p>

		<section aria-labelledby="about-source-title">
			<h3 id="about-source-title">{strings.about.sourceLabel}</h3>
			<p class="source-link">
				<a href={flag.meta.source.url} target="_blank" rel="noreferrer">{flag.meta.source.title}</a>
			</p>
		</section>

		<section aria-labelledby="about-geometry-title">
			<h3 id="about-geometry-title">
				{flag.copy.about.geometryTitle ?? strings.about.title}
			</h3>
			<p>{flag.copy.about.geometryText}</p>
		</section>

		<section aria-labelledby="about-controls-title">
			<h3 id="about-controls-title">{strings.about.controlsTitle}</h3>
			<p>{strings.about.controlsText}</p>
		</section>
	</div>
</div>

<style>
	.about {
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
		padding: 16px 20px 22px;
		overflow-y: auto;
		font-size: 0.9rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}

	.intro {
		margin: 0 0 18px;
		color: var(--ink);
		font-size: 0.95rem;
	}

	section + section {
		margin-top: 18px;
	}

	h3 {
		margin: 0 0 6px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	p {
		margin: 0;
	}

	.source-link a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--accent-ink);
		text-underline-offset: 3px;
		overflow-wrap: anywhere;
	}
</style>
