<script lang="ts">
	import { onMount } from 'svelte';
	import { Canvas } from '@threlte/core';
	import { NoToneMapping, SRGBColorSpace, WebGLRenderer } from 'three';
	import type { Flag } from '../flags/types';
	import type { FlagPlayer } from '../player/player.svelte';
	import Scene from './Scene.svelte';
	import type { ThemeOverrides } from './colors';
	import { renderFlagSvg } from '../export/svg';
	import { detectWebGLSupport } from './webgl';
	import { strings } from '../ui/strings';

	let {
		flag,
		player,
		showLabels = true,
		showGuides = true,
		autoZoom = false,
		theme,
		label,
		canvas = $bindable<HTMLCanvasElement | null>(null)
	}: {
		flag: Flag;
		player: FlagPlayer;
		showLabels?: boolean;
		showGuides?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
		label?: string;
		canvas?: HTMLCanvasElement | null;
	} = $props();

	let host = $state<HTMLDivElement>();
	let webgl = $state<boolean | null>(null);

	// Preserve the drawing buffer so "Download PNG" can read the last painted
	// frame even while the render loop is idle (render-on-demand).
	const createRenderer = (element: HTMLCanvasElement) =>
		new WebGLRenderer({
			canvas: element,
			antialias: true,
			alpha: true,
			preserveDrawingBuffer: true,
			powerPreference: 'high-performance'
		});

	onMount(() => {
		webgl = detectWebGLSupport();
	});

	$effect(() => {
		if (webgl !== true || !host) {
			canvas = null;
			return;
		}
		const target = host;
		const find = () => {
			const element = target.querySelector('canvas');
			if (element instanceof HTMLCanvasElement) canvas = element;
		};
		find();
		const observer = new MutationObserver(find);
		observer.observe(target, { childList: true, subtree: true });
		const frame = requestAnimationFrame(find);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			canvas = null;
		};
	});

	const fallbackSrc = $derived.by(() => {
		const step = flag.steps[player.stepIndex] ?? flag.steps[0];
		const svg = renderFlagSvg(flag, player.stepIndex, player.progress, {
			width: 900,
			box: autoZoom && step?.focus ? step.focus : undefined,
			background: theme?.paper ?? '#F6F1E7',
			showLabels,
			showGuides,
			theme
		});
		return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
	});
</script>

<div class="flag-canvas">
	<div class="canvas-stage" role="img" aria-label={label} bind:this={host}>
		{#if webgl === true}
			<Canvas
				toneMapping={NoToneMapping}
				colorSpace={SRGBColorSpace}
				dpr={[1, 2]}
				renderMode="on-demand"
				shadows={false}
				{createRenderer}
			>
				{#key flag.id}
					<Scene {flag} {player} {showLabels} {showGuides} {autoZoom} {theme} />
				{/key}
			</Canvas>
		{:else}
			<div class="fallback-visual">
				<img class="fallback-image" src={fallbackSrc} alt="" draggable="false" />
			</div>
		{/if}
	</div>

	{#if webgl === false}
		<div class="webgl-notice" role="status">
			<strong>{strings.webgl.title}</strong>
			<span>{strings.webgl.body}</span>
		</div>
	{/if}
</div>

<style>
	.flag-canvas {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 200px;
	}

	.canvas-stage {
		width: 100%;
		height: 100%;
	}

	.fallback-visual {
		width: 100%;
		height: 100%;
		display: grid;
		place-items: center;
	}

	.fallback-image {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.webgl-notice {
		position: absolute;
		left: 50%;
		bottom: 12px;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		gap: 2px;
		width: min(92%, 460px);
		padding: 10px 14px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink);
		font-size: 12.5px;
		line-height: 1.45;
		box-shadow: var(--shadow);
	}

	.webgl-notice strong {
		font-size: 13px;
		font-weight: 600;
	}
</style>
