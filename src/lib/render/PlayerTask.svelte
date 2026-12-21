<script lang="ts">
	import { useTask } from '@threlte/core';
	import type { FlagPlayer } from '../player/player.svelte';

	let { player }: { player: FlagPlayer } = $props();

	// Threlte's frame delta is in seconds; the player's clock is milliseconds.
	// The scheduler only runs (and only renders) while the player is active.
	useTask(
		(delta) => {
			player.tick(delta * 1000);
		},
		{ running: () => player.active }
	);
</script>
