<script lang="ts">
	import { useThrelte } from '@threlte/core';
	import { Color } from 'three';
	import type { Flag } from '../flags/types';
	import type { Box } from '../geometry/primitives';
	import { frame } from '../player/frame';
	import FillPrimitive from './FillPrimitive.svelte';
	import PointMarker from './PointMarker.svelte';
	import StrokePrimitive from './StrokePrimitive.svelte';
	import CameraRig from './CameraRig.svelte';
	import { resolveColors, type ThemeOverrides } from './colors';

	let {
		flag,
		stepIndex,
		progress,
		showLabels = true,
		showGuides = true,
		autoZoom = false,
		theme
	}: {
		flag: Flag;
		stepIndex: number;
		progress: number;
		showLabels?: boolean;
		showGuides?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
	} = $props();

	const { scene, invalidate } = useThrelte();
	const colors = $derived(resolveColors(flag, theme));
	const labelFont = '/fonts/NotoSans-Medium.ttf';

	let pixelToWorld = $state(0.002);

	const currentStep = $derived(flag.steps[stepIndex]);
	const viewBox = $derived<Box>(autoZoom && currentStep?.focus ? currentStep.focus : flag.bounds);

	const display = $derived.by(() => {
		const list = frame(flag, stepIndex, progress);
		return list.filter((item) => {
			if (!showGuides && (item.role === 'guide' || item.role === 'outline')) return false;
			return true;
		});
	});

	$effect(() => {
		scene.background = new Color(colors.paper);
		invalidate();
		return () => {
			scene.background = null;
		};
	});

	$effect(() => {
		// Any display-list or theme change must repaint the on-demand canvas.
		void display;
		void colors;
		invalidate();
	});
</script>

<CameraRig box={viewBox} bind:pixelToWorld />

{#each display as item (item.id)}
	{#if item.shape.kind === 'fill'}
		<FillPrimitive {item} {colors} />
	{:else if item.shape.kind === 'point'}
		<PointMarker {item} {colors} {pixelToWorld} showLabel={showLabels} {labelFont} />
	{:else}
		<StrokePrimitive {item} {colors} />
	{/if}
{/each}
