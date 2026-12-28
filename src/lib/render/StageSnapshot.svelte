<script lang="ts">
	import { untrack } from 'svelte';
	import type { Flag } from '../flags/types';
	import { FlagPlayer } from '../player/player.svelte';
	import { themeCanvas, type ThemeName } from '../ui/theme';
	import FlagCanvas from './FlagCanvas.svelte';

	let {
		flag,
		stepIndex = flag.steps.length - 1,
		progress = 1,
		themeName = 'light',
		autoZoom = false,
		showLabels = true,
		showGuides = true,
		showGhost = false,
		width = 900,
		height = 640
	}: {
		flag: Flag;
		stepIndex?: number;
		progress?: number;
		themeName?: ThemeName;
		autoZoom?: boolean;
		showLabels?: boolean;
		showGuides?: boolean;
		showGhost?: boolean;
		width?: number;
		height?: number;
	} = $props();

	const player = untrack(() => {
		const instance = new FlagPlayer(flag, {
			stepIndex,
			progress,
			playing: false,
			reducedMotion: true
		});
		instance.seek(stepIndex, progress);
		return instance;
	});
	const theme = $derived(themeCanvas(themeName, flag, 1));
</script>

<div
	class="stage-snapshot"
	data-testid="stage-snapshot"
	style:width="{width}px"
	style:height="{height}px"
	style:background={theme.paper}
>
	<FlagCanvas
		{flag}
		{player}
		{autoZoom}
		{showLabels}
		{showGuides}
		{showGhost}
		{theme}
		label={flag.copy.title}
	/>
</div>

<style>
	.stage-snapshot {
		position: relative;
		overflow: hidden;
	}
</style>
