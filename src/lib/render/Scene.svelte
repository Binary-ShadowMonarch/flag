<script lang="ts">
	import { untrack } from 'svelte';
	import { useThrelte } from '@threlte/core';
	import { Color } from 'three';
	import type { Flag } from '../flags/types';
	import type { Box } from '../geometry/primitives';
	import { frame } from '../player/frame';
	import type { FlagPlayer } from '../player/player.svelte';
	import FillPrimitive from './FillPrimitive.svelte';
	import PointMarker from './PointMarker.svelte';
	import PlayerTask from './PlayerTask.svelte';
	import StrokePrimitive from './StrokePrimitive.svelte';
	import CameraRig from './CameraRig.svelte';
	import ToolIndicator from './ToolIndicator.svelte';
	import { easeInOutCubic } from './camera';
	import {
		colorsEqual,
		lerpRenderColors,
		resolveColors,
		type RenderColors,
		type ThemeOverrides
	} from './colors';

	let {
		flag,
		player,
		showLabels = true,
		showGuides = true,
		autoZoom = false,
		theme
	}: {
		flag: Flag;
		player: FlagPlayer;
		showLabels?: boolean;
		showGuides?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
	} = $props();

	const { scene, invalidate } = useThrelte();
	const targetColors = $derived(resolveColors(flag, theme));
	let colors = $state.raw<RenderColors>(untrack(() => resolveColors(flag, theme)));
	let colorFrame = 0;
	const labelFont = '/fonts/NotoSans-Medium.ttf';

	let pixelToWorld = $state(0.002);

	const stepIndex = $derived(player.stepIndex);
	const progress = $derived(player.progress);
	const currentStep = $derived(flag.steps[stepIndex]);
	const viewBox = $derived<Box>(autoZoom && currentStep?.focus ? currentStep.focus : flag.bounds);

	const display = $derived.by(() => {
		const list = frame(flag, stepIndex, progress);
		return list.filter((item) => {
			if (!showGuides && (item.role === 'guide' || item.role === 'outline')) return false;
			return true;
		});
	});

	const activeItem = $derived.by(() => {
		for (let i = display.length - 1; i >= 0; i--) {
			const item = display[i];
			if (item.emphasis !== 'current' || item.opacity <= 0.01) continue;
			if (item.progress <= 0 || item.progress >= 1) continue;
			if (
				item.shape.kind === 'segment' ||
				item.shape.kind === 'arc' ||
				item.shape.kind === 'circle'
			) {
				return item;
			}
		}
		return undefined;
	});

	$effect(() => {
		const target = targetColors;
		const from = untrack(() => colors);
		if (colorsEqual(from, target)) return;
		cancelAnimationFrame(colorFrame);
		if (player.reducedMotion) {
			colors = target;
			invalidate();
			return;
		}
		const started = performance.now();
		const duration = 400;
		const step = (now: number) => {
			const t = Math.min(1, Math.max(0, (now - started) / duration));
			colors = lerpRenderColors(from, target, easeInOutCubic(t));
			invalidate();
			if (t < 1) colorFrame = requestAnimationFrame(step);
		};
		colorFrame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(colorFrame);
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

<CameraRig box={viewBox} reducedMotion={player.reducedMotion} bind:pixelToWorld />
<PlayerTask {player} />

{#each display as item (item.id)}
	{#if item.shape.kind === 'fill'}
		<FillPrimitive {item} {colors} />
	{:else if item.shape.kind === 'point'}
		<PointMarker {item} {colors} {pixelToWorld} showLabel={showLabels} {labelFont} />
	{:else}
		<StrokePrimitive {item} {colors} />
	{/if}
{/each}

<ToolIndicator item={activeItem} {colors} {pixelToWorld} />
