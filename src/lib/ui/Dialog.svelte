<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		labelledBy,
		variant = 'center',
		onclose,
		children
	}: {
		open: boolean;
		labelledBy: string;
		variant?: 'center' | 'sheet';
		onclose?: () => void;
		children: Snippet;
	} = $props();

	let dialog = $state<HTMLDialogElement>();

	$effect(() => {
		const el = dialog;
		if (!el) return;
		if (open && !el.open) {
			el.showModal();
		} else if (!open && el.open) {
			el.close();
		}
	});

	const handleClose = () => {
		open = false;
		onclose?.();
	};

	const handleBackdropClick = (event: MouseEvent) => {
		if (event.target === dialog) open = false;
	};
</script>

<dialog
	bind:this={dialog}
	class="dialog {variant}"
	aria-labelledby={labelledBy}
	onclose={handleClose}
	onclick={handleBackdropClick}
>
	<div class="dialog-card">
		{@render children()}
	</div>
</dialog>

<style>
	.dialog {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--ink);
		max-width: min(92vw, 520px);
		width: 100%;
		max-height: 88dvh;
		margin: auto;
		overflow: visible;
	}

	.dialog::backdrop {
		background: var(--backdrop, rgba(24, 20, 16, 0.5));
	}

	.dialog.sheet {
		max-width: 100%;
		width: 100%;
		max-height: 76dvh;
		margin: auto 0 0;
	}

	.dialog-card {
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 16px;
		box-shadow: var(--shadow);
		max-height: 88dvh;
		overflow: auto;
	}

	.dialog.sheet .dialog-card {
		border-radius: 18px 18px 0 0;
		border-bottom: 0;
		max-height: 76dvh;
	}

	@media (max-width: 560px) {
		.dialog:not(.sheet) {
			max-width: calc(100vw - 20px);
			max-height: 90dvh;
		}

		.dialog:not(.sheet) .dialog-card {
			max-height: 90dvh;
		}
	}
</style>
