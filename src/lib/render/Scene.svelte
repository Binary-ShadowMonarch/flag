<script lang="ts">
	import { untrack } from 'svelte';
	import { useThrelte } from '@threlte/core';
	import { Color, Vector3 } from 'three';
	import type { Flag } from '../flags/types';
	import type { Box } from '../geometry/primitives';
	import { frame } from '../player/frame';
	import type { FlagPlayer } from '../player/player.svelte';
	import type { DisplayItem } from '../player/types-public';
	import type { CanvasPointInfo } from './types';
	import FillPrimitive from './FillPrimitive.svelte';
	import PointMarker from './PointMarker.svelte';
	import PlayerTask from './PlayerTask.svelte';
	import StrokePrimitive from './StrokePrimitive.svelte';
	import CameraRig from './CameraRig.svelte';
	import ToolIndicator from './ToolIndicator.svelte';
	import { easeInOutCubic } from './camera';
	import {
		colorsEqual,
		lerpRenderColors,
		resolveColors,
		type RenderColors,
		type ThemeOverrides
	} from './colors';

	let {
		flag,
		player,
		showLabels = true,
		showGuides = true,
		showGhost = true,
		autoZoom = false,
		theme,
		zoom = 1,
		pan = { x: 0, y: 0 },
		instantCamera = false,
		highlightId = null,
		highlightLabel = null,
		onPointHover,
		onPointSelect,
		pixelToWorld = $bindable(0.002)
	}: {
		flag: Flag;
		player: FlagPlayer;
		showLabels?: boolean;
		showGuides?: boolean;
		showGhost?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
		zoom?: number;
		pan?: { x: number; y: number };
		instantCamera?: boolean;
		highlightId?: string | null;
		highlightLabel?: string | null;
		onPointHover?: (info: CanvasPointInfo | null) => void;
		onPointSelect?: (stepIndex: number) => void;
		pixelToWorld?: number;
	} = $props();

	const { scene, invalidate, camera, renderer } = useThrelte();
	const targetColors = $derived(resolveColors(flag, theme));
	let colors = $state.raw<RenderColors>(untrack(() => resolveColors(flag, theme)));
	let colorFrame = 0;
	const labelFont = '/fonts/NotoSans-Medium.ttf';

	let hoveredPointId = $state<string | null>(null);

	const stepIndex = $derived(player.stepIndex);
	const progress = $derived(player.progress);
	const currentStep = $derived(flag.steps[stepIndex]);
	const viewBox = $derived<Box>(autoZoom && currentStep?.focus ? currentStep.focus : flag.bounds);

	const display = $derived.by(() => {
		const list = frame(flag, stepIndex, progress);
		return list.filter((item) => {
			if (!showGuides && (item.role === 'guide' || item.role === 'outline')) return false;
			if (!showGuides && item.shape.kind === 'dimension') return false;
			return true;
		});
	});

	const shownDisplay = $derived.by(() => {
		const hoverId = hoveredPointId;
		const externalId = highlightId;
		const externalLabel = highlightLabel;
		if (!hoverId && !externalId && !externalLabel) return display;
		return display.map((item) => {
			const match =
				(hoverId !== null && item.id === hoverId) ||
				(externalId !== null && item.id === externalId) ||
				(externalLabel !== null &&
					item.shape.kind === 'point' &&
					item.shape.label === externalLabel);
			if (!match) return item;
			return {
				...item,
				emphasis: 'highlight' as const,
				opacity: 1,
				labelOpacity: 1,
				progress: 1
			};
		});
	});

	const ghostItems = $derived.by((): DisplayItem[] => {
		if (!showGhost || player.atEnd) return [];
		const last = flag.steps.length - 1;
		return frame(flag, last, 1)
			.filter((item) => item.shape.kind === 'fill')
			.map((item) => {
				if (item.shape.kind !== 'fill') throw new Error('unreachable');
				return {
					...item,
					id: `ghost-${item.id}`,
					shape: { ...item.shape, color: 'ink', layer: -10 },
					opacity: 0.06,
					progress: 1,
					emphasis: 'normal' as const,
					tinted: false,
					labelOpacity: 0
				};
			});
	});

	const activeItem = $derived.by(() => {
		if (player.reducedMotion) return undefined;
		for (let i = display.length - 1; i >= 0; i--) {
			const item = display[i];
			if (item.emphasis !== 'current' || item.opacity <= 0.01) continue;
			if (item.progress <= 0 || item.progress >= 1) continue;
			if (
				item.shape.kind === 'segment' ||
				item.shape.kind === 'arc' ||
				item.shape.kind === 'circle'
			) {
				return item;
			}
		}
		return undefined;
	});

	$effect(() => {
		const target = targetColors;
		const from = untrack(() => colors);
		if (colorsEqual(from, target)) return;
		cancelAnimationFrame(colorFrame);
		if (player.reducedMotion) {
			colors = target;
			invalidate();
			return;
		}
		const started = performance.now();
		const duration = 400;
		const step = (now: number) => {
			const t = Math.min(1, Math.max(0, (now - started) / duration));
			colors = lerpRenderColors(from, target, easeInOutCubic(t));
			invalidate();
			if (t < 1) colorFrame = requestAnimationFrame(step);
		};
		colorFrame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(colorFrame);
	});

	$effect(() => {
		scene.background = new Color(colors.paper);
		invalidate();
		return () => {
			scene.background = null;
		};
	});

	$effect(() => {
		// Any display-list or theme change must repaint the on-demand canvas.
		void display;
		void colors;
		invalidate();
	});

	const findStepIndex = (itemId: string): number => {
		for (let i = flag.steps.length - 1; i >= 0; i--) {
			if (flag.steps[i].adds.some((primitive) => primitive.id === itemId)) return i;
		}
		return 0;
	};

	const hitPoint = (event: PointerEvent | MouseEvent): DisplayItem | null => {
		const el = renderer.domElement;
		const rect = el.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return null;
		const cam = camera.current;
		if (!cam) return null;
		const x = event.clientX - rect.left;
		const y = event.clientY - rect.top;
		const world = new Vector3();
		let best: DisplayItem | null = null;
		let bestDistance = 18;
		for (let i = display.length - 1; i >= 0; i--) {
			const item = display[i];
			if (item.shape.kind !== 'point') continue;
			if (item.opacity * item.labelOpacity <= 0.05 || item.progress < 0.05) continue;
			world.set(item.shape.at.x, item.shape.at.y, 0).project(cam);
			const sx = (world.x * 0.5 + 0.5) * rect.width;
			const sy = (-world.y * 0.5 + 0.5) * rect.height;
			const distance = Math.hypot(sx - x, sy - y);
			if (distance < bestDistance) {
				bestDistance = distance;
				best = item;
			}
		}
		return best;
	};

	let lastHoverId: string | null = null;
	const emitHover = (item: DisplayItem | null) => {
		const id = item?.id ?? null;
		if (id === lastHoverId) return;
		lastHoverId = id;
		hoveredPointId = id;
		renderer.domElement.style.cursor = id ? 'pointer' : '';
		if (!item || item.shape.kind !== 'point') {
			onPointHover?.(null);
			return;
		}
		const step = findStepIndex(item.id);
		const source = flag.steps[step];
		onPointHover?.({
			id: item.id,
			label: item.shape.label,
			stepIndex: step,
			title: source.title,
			explanation: source.explanation
		});
	};

	$effect(() => {
		const el = renderer.domElement;
		const onMove = (event: PointerEvent) => emitHover(hitPoint(event));
		const onLeave = () => emitHover(null);
		const onClick = (event: MouseEvent) => {
			const item = hitPoint(event);
			if (item) onPointSelect?.(findStepIndex(item.id));
		};
		el.addEventListener('pointermove', onMove);
		el.addEventListener('pointerleave', onLeave);
		el.addEventListener('click', onClick);
		return () => {
			el.removeEventListener('pointermove', onMove);
			el.removeEventListener('pointerleave', onLeave);
			el.removeEventListener('click', onClick);
			el.style.cursor = '';
		};
	});
</script>

<CameraRig
	box={viewBox}
	reducedMotion={player.reducedMotion}
	{zoom}
	{pan}
	{instantCamera}
	bind:pixelToWorld
/>
<PlayerTask {player} />

{#if ghostItems.length > 0}
	{#each ghostItems as item (item.id)}
		<FillPrimitive {item} {colors} />
	{/each}
{/if}

{#each shownDisplay as item (item.id)}
	{#if item.shape.kind === 'fill'}
		<FillPrimitive {item} {colors} />
	{:else if item.shape.kind === 'point'}
		<PointMarker {item} {colors} {pixelToWorld} showLabel={showLabels} {labelFont} />
	{:else}
		<StrokePrimitive {item} {colors} {pixelToWorld} showLabel={showLabels} {labelFont} />
	{/if}
{/each}

<ToolIndicator item={activeItem} {colors} {pixelToWorld} />
