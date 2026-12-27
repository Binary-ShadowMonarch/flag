<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { NoToneMapping, SRGBColorSpace } from 'three';
	import type { Flag } from '../flags/types';
	import type { FlagPlayer } from '../player/player.svelte';
	import Scene from './Scene.svelte';
	import type { ThemeOverrides } from './colors';

	let {
		flag,
		player,
		showLabels = true,
		showGuides = true,
		autoZoom = false,
		theme,
		label
	}: {
		flag: Flag;
		player: FlagPlayer;
		showLabels?: boolean;
		showGuides?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
		label?: string;
	} = $props();
</script>

<div class="flag-canvas" role="img" aria-label={label}>
	<Canvas
		toneMapping={NoToneMapping}
		colorSpace={SRGBColorSpace}
		dpr={[1, 2]}
		renderMode="on-demand"
		shadows={false}
	>
		{#key flag.id}
			<Scene {flag} {player} {showLabels} {showGuides} {autoZoom} {theme} />
		{/key}
	</Canvas>
</div>

<style>
	.flag-canvas {
		width: 100%;
		height: 100%;
		min-height: 200px;
	}
</style>
