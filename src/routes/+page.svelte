<script lang="ts">
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { nepalFlag } from '../lib/flags/nepal';
	import { FlagPlayer } from '../lib/player/player.svelte';
	import { stepIndexFromParam, stepParamFromIndex } from '../lib/player/url';
	import FlagCanvas from '../lib/render/FlagCanvas.svelte';

	const initialState = () => {
		if (!browser) return { stepIndex: 0, progress: 0, playing: false };
		const index = stepIndexFromParam(page.url.searchParams.get('step'), nepalFlag.steps.length);
		if (index === null) return { stepIndex: 0, progress: 0, playing: true };
		return { stepIndex: index, progress: 1, playing: false };
	};

	const player = new FlagPlayer(nepalFlag, initialState());

	// Keep the current clause in the URL so a view can be shared or reloaded.
	if (browser) {
		$effect(() => {
			const step = stepParamFromIndex(player.stepIndex);
			const url = new URL(window.location.href);
			if (url.searchParams.get('step') === step) return;
			url.searchParams.set('step', step);
			history.replaceState(history.state, '', url);
		});
	}
</script>

<main class="h-screen w-screen">
	<FlagCanvas flag={nepalFlag} {player} />
</main>
