<script lang="ts">
	import { listMeta } from '../lib/flags/registry';
	import Gallery from '../lib/ui/Gallery.svelte';
	import { strings } from '../lib/ui/strings';

	const entries = listMeta();
</script>

<svelte:head>
	<title>{strings.gallery.title} · {strings.meta.titleSuffix}</title>
	<meta name="description" content={strings.gallery.subtitle} />
	<meta name="color-scheme" content="light dark" />
</svelte:head>

<Gallery {entries} />
