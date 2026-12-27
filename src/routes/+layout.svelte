<script lang="ts">
	import './layout.css';
	import { browser } from '$app/env';
	import { onNavigate } from '$app/navigation';
	import CommandPalette from '../lib/ui/CommandPalette.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onNavigate((navigation) => {
		if (!browser || typeof document === 'undefined') return;
		if (!('startViewTransition' in document)) return;
		if (!navigation.from || !navigation.to) return;
		if (navigation.from.url.pathname === navigation.to.url.pathname) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise<void>((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<a class="skip-link" href="#main-content">Skip to main content</a>
{@render children()}
<CommandPalette />
