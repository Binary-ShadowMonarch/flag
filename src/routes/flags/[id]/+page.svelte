<script lang="ts">
	import Visualizer from '../../../lib/ui/Visualizer.svelte';
	import { strings } from '../../../lib/ui/strings';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const flag = $derived(data.flag);
</script>

<svelte:head>
	<title>{flag.copy.title} · {strings.meta.titleSuffix}</title>
	<meta name="description" content={flag.copy.about.intro} />
	<meta name="color-scheme" content="light dark" />
</svelte:head>

{#key flag.id}
	<Visualizer {flag} />
{/key}
