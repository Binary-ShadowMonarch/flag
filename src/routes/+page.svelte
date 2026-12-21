<script lang="ts">
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { nepalFlag } from '../lib/flags/nepal';
	import FlagCanvas from '../lib/render/FlagCanvas.svelte';

	const requested = $derived.by(() => {
		if (!browser) return 24;
		const raw = page.url.searchParams.get('step');
		const value = Number(raw ?? 24);
		return Number.isFinite(value) ? Math.round(value) : 24;
	});
	const stepIndex = $derived(Math.min(nepalFlag.steps.length - 1, Math.max(0, requested - 1)));
</script>

<main class="h-screen w-screen">
	<FlagCanvas flag={nepalFlag} {stepIndex} progress={1} />
</main>
