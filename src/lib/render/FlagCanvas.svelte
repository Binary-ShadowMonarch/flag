<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { NoToneMapping, SRGBColorSpace } from 'three';
	import type { Flag } from '../flags/types';
	import Scene from './Scene.svelte';
	import type { ThemeOverrides } from './colors';

	let {
		flag,
		stepIndex = 0,
		progress = 1,
		showLabels = true,
		showGuides = true,
		autoZoom = false,
		theme
	}: {
		flag: Flag;
		stepIndex?: number;
		progress?: number;
		showLabels?: boolean;
		showGuides?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
	} = $props();
</script>

<div class="flag-canvas">
	<Canvas
		toneMapping={NoToneMapping}
		colorSpace={SRGBColorSpace}
		dpr={[1, 2]}
		renderMode="on-demand"
		shadows={false}
	>
		{#key flag.id}
			<Scene {flag} {stepIndex} {progress} {showLabels} {showGuides} {autoZoom} {theme} />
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
