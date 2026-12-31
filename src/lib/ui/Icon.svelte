<script lang="ts">
	type IconName =
		| 'play'
		| 'pause'
		| 'previous'
		| 'next'
		| 'replay'
		| 'settings'
		| 'info'
		| 'light'
		| 'dark'
		| 'close'
		| 'list'
		| 'grid'
		| 'check'
		| 'chevron-down'
		| 'download'
		| 'search'
		| 'zoom-in'
		| 'zoom-out'
		| 'fit'
		| 'label'
		| 'guides'
		| 'share'
		| 'more'
		| 'link';

	let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.9"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{#if name === 'play'}
		<path d="M7 4.5 19.5 12 7 19.5Z" fill="currentColor" stroke="none" />
	{:else if name === 'pause'}
		<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
		<rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
	{:else if name === 'previous'}
		<path d="m14.5 5-7 7 7 7" />
	{:else if name === 'next'}
		<path d="m9.5 5 7 7-7 7" />
	{:else if name === 'replay'}
		<path d="M4 5v5h5" />
		<path d="M4.6 10a8 8 0 1 1 1.7 8.4" />
	{:else if name === 'settings'}
		<path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
		<circle cx="15" cy="7" r="2.2" />
		<circle cx="9" cy="17" r="2.2" />
	{:else if name === 'info'}
		<circle cx="12" cy="12" r="9" />
		<path d="M12 11v5" />
		<circle cx="12" cy="7.7" r="0.9" fill="currentColor" stroke="none" />
	{:else if name === 'light'}
		<circle cx="12" cy="12" r="4" />
		<path
			d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"
		/>
	{:else if name === 'dark'}
		<path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7Z" />
	{:else if name === 'close'}
		<path d="m6 6 12 12M18 6 6 18" />
	{:else if name === 'list'}
		<path d="M8 6h12M8 12h12M8 18h12" />
		<circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
		<circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
		<circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
	{:else if name === 'grid'}
		<rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
		<rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
		<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
		<rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
	{:else if name === 'check'}
		<path d="m5 12.5 4.5 4.5L19 7.5" />
	{:else if name === 'chevron-down'}
		<path d="m6 9 6 6 6-6" />
	{:else if name === 'download'}
		<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" />
	{:else if name === 'search'}
		<circle cx="10.5" cy="10.5" r="6.5" />
		<path d="m15.5 15.5 4.5 4.5" />
	{:else if name === 'zoom-in'}
		<circle cx="10.5" cy="10.5" r="6.5" />
		<path d="m15.5 15.5 4.5 4.5M8 10.5h5M10.5 8v5" />
	{:else if name === 'zoom-out'}
		<circle cx="10.5" cy="10.5" r="6.5" />
		<path d="m15.5 15.5 4.5 4.5M8 10.5h5" />
	{:else if name === 'fit'}
		<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
		<rect x="9" y="9" width="6" height="6" rx="1" />
	{:else if name === 'label'}
		<path d="M4 6.5V4h9.5l6.5 8-6.5 8H4v-2.5" />
		<circle cx="8" cy="12" r="1.2" fill="currentColor" stroke="none" />
	{:else if name === 'guides'}
		<path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
		<circle cx="12" cy="12" r="4.5" />
		<path d="m14.5 9.5 4 4" />
	{:else if name === 'share'}
		<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.7-2.7A4.5 4.5 0 0 0 12.7 4.9l-1.3 1.3" />
		<path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.7 2.7a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3" />
	{:else if name === 'more'}
		<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none" />
		<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
		<circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none" />
	{:else if name === 'link'}
		<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.7-2.7A4.5 4.5 0 0 0 12.7 4.9l-1.3 1.3" />
		<path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.7 2.7a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3" />
	{/if}
</svg>
