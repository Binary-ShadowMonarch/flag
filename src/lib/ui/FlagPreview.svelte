<script lang="ts">
	import type { FlagPreview, PaletteEntry } from '../flags/types';
	import { previewPaths, previewViewBox } from '../render/preview';

	let {
		preview,
		palette
	}: {
		preview: FlagPreview;
		palette: Record<string, PaletteEntry>;
	} = $props();

	const viewBox = $derived(previewViewBox(preview));
	const paths = $derived(previewPaths(preview, palette));
</script>

<svg
	class="flag-preview"
	{viewBox}
	preserveAspectRatio="xMidYMid meet"
	aria-hidden="true"
	focusable="false"
>
	{#each paths as path, index (index)}
		<path d={path.d} fill={path.fill} fill-rule={path.fillRule} />
	{/each}
</svg>
