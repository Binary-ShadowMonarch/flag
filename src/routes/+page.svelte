<script lang="ts">
	import { staticFlagRepository } from '../lib/flags/registry';
	import Visualizer from '../lib/ui/Visualizer.svelte';
	import { strings } from '../lib/ui/strings';

	const flag = staticFlagRepository.get('nepal');
	if (!flag) throw new Error('Nepal flag definition is missing');
</script>

<svelte:head>
	<title>{strings.meta.title}</title>
	<meta name="description" content={strings.meta.description} />
	<meta name="color-scheme" content="light dark" />
</svelte:head>

<Visualizer {flag} />
