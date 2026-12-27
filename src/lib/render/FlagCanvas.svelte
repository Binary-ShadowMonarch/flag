<script lang="ts">
	import { onMount } from 'svelte';
	import { Canvas } from '@threlte/core';
	import { NoToneMapping, SRGBColorSpace, WebGLRenderer } from 'three';
	import type { Flag } from '../flags/types';
	import type { FlagPlayer } from '../player/player.svelte';
	import Scene from './Scene.svelte';
	import type { CanvasPointInfo } from './types';
	import type { ThemeOverrides } from './colors';
	import { renderFlagSvg } from '../export/svg';
	import { detectWebGLSupport } from './webgl';
	import { strings } from '../ui/strings';

	let {
		flag,
		player,
		showLabels = true,
		showGuides = true,
		showGhost = true,
		autoZoom = false,
		theme,
		label,
		highlightId = null,
		highlightLabel = null,
		onPointHover,
		onPointSelect,
		onSwipe,
		zoom = $bindable(1),
		pan = $bindable({ x: 0, y: 0 }),
		canvas = $bindable<HTMLCanvasElement | null>(null)
	}: {
		flag: Flag;
		player: FlagPlayer;
		showLabels?: boolean;
		showGuides?: boolean;
		showGhost?: boolean;
		autoZoom?: boolean;
		theme?: ThemeOverrides;
		label?: string;
		highlightId?: string | null;
		highlightLabel?: string | null;
		onPointHover?: (info: CanvasPointInfo | null) => void;
		onPointSelect?: (stepIndex: number) => void;
		onSwipe?: (direction: 1 | -1) => void;
		zoom?: number;
		pan?: { x: number; y: number };
		canvas?: HTMLCanvasElement | null;
	} = $props();

	let host = $state<HTMLDivElement>();
	let webgl = $state<boolean | null>(null);
	let pixelToWorld = $state(0.002);
	let instantCamera = $state(false);

	// Preserve the drawing buffer so "Download PNG" can read the last painted
	// frame even while the render loop is idle (render-on-demand).
	const createRenderer = (element: HTMLCanvasElement) =>
		new WebGLRenderer({
			canvas: element,
			antialias: true,
			alpha: true,
			preserveDrawingBuffer: true,
			powerPreference: 'high-performance'
		});

	onMount(() => {
		webgl = detectWebGLSupport();
	});

	$effect(() => {
		if (webgl !== true || !host) {
			canvas = null;
			return;
		}
		const target = host;
		const find = () => {
			const element = target.querySelector('canvas');
			if (element instanceof HTMLCanvasElement) canvas = element;
		};
		find();
		const observer = new MutationObserver(find);
		observer.observe(target, { childList: true, subtree: true });
		const frame = requestAnimationFrame(find);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			canvas = null;
		};
	});

	const fallbackSrc = $derived.by(() => {
		const step = flag.steps[player.stepIndex] ?? flag.steps[0];
		const svg = renderFlagSvg(flag, player.stepIndex, player.progress, {
			width: 900,
			box: autoZoom && step?.focus ? step.focus : undefined,
			background: theme?.paper ?? '#F6F1E7',
			showLabels,
			showGuides,
			showGhost,
			theme
		});
		return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
	});

	const MIN_ZOOM = 0.5;
	const MAX_ZOOM = 8;
	const clampZoom = (value: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));

	type Point = { x: number; y: number };
	type Gesture =
		| {
				mode: 'pan';
				startX: number;
				startY: number;
				startPan: Point;
				moved: boolean;
		  }
		| {
				mode: 'pinch';
				startZoom: number;
				startPan: Point;
				startDistance: number;
				startPixelToWorld: number;
		  }
		| { mode: 'swipe'; startX: number; startY: number; moved: boolean };

	let pointers: Record<number, Point> = {};
	let gesture: Gesture | null = null;
	const pointerCount = () => Object.keys(pointers).length;
	const pointerValues = () => Object.values(pointers);

	const resetGesture = () => {
		pointers = {};
		gesture = null;
		instantCamera = false;
	};

	const onPointerDown = (event: PointerEvent) => {
		if (event.pointerType === 'mouse') return;
		if (!(event.currentTarget instanceof HTMLElement)) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
		instantCamera = true;
		if (pointerCount() === 1) {
			gesture = {
				mode: 'pan',
				startX: event.clientX,
				startY: event.clientY,
				startPan: { ...pan },
				moved: false
			};
		} else if (pointerCount() === 2) {
			const [a, b] = pointerValues();
			gesture = {
				mode: 'pinch',
				startZoom: zoom,
				startPan: { ...pan },
				startDistance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
				startPixelToWorld: pixelToWorld
			};
		}
	};

	const onPointerMove = (event: PointerEvent) => {
		if (!pointers[event.pointerId] || !gesture) return;
		pointers[event.pointerId] = { x: event.clientX, y: event.clientY };

		if (gesture.mode === 'pan' && pointerCount() === 1) {
			const dx = event.clientX - gesture.startX;
			const dy = event.clientY - gesture.startY;
			if (!gesture.moved && Math.hypot(dx, dy) > 10) {
				gesture.moved = true;
				if (Math.abs(dx) > Math.abs(dy) * 1.25) {
					const startPan = { ...gesture.startPan };
					gesture = {
						mode: 'swipe',
						startX: gesture.startX,
						startY: gesture.startY,
						moved: true
					};
					pan = startPan;
					return;
				}
			}
			if (gesture.moved) {
				pan = {
					x: gesture.startPan.x - dx * pixelToWorld,
					y: gesture.startPan.y + dy * pixelToWorld
				};
			}
			return;
		}

		if (gesture.mode === 'pinch' && pointerCount() >= 2) {
			const [a, b] = pointerValues();
			const distance = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
			const ratio = distance / gesture.startDistance;
			const nextZoom = clampZoom(gesture.startZoom * ratio);
			const midX = (a.x + b.x) / 2;
			const midY = (a.y + b.y) / 2;
			const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
			const offsetX = midX - rect.left - rect.width / 2;
			const offsetY = midY - rect.top - rect.height / 2;
			const worldMidX = offsetX * gesture.startPixelToWorld;
			const worldMidY = -offsetY * gesture.startPixelToWorld;
			const factor = 1 - gesture.startZoom / nextZoom;
			pan = {
				x: gesture.startPan.x + worldMidX * factor,
				y: gesture.startPan.y + worldMidY * factor
			};
			zoom = nextZoom;
		}
	};

	const finishPointer = (event: PointerEvent) => {
		if (!gesture) {
			delete pointers[event.pointerId];
			return;
		}
		if (gesture.mode === 'swipe' && pointerCount() === 1) {
			const dx = event.clientX - gesture.startX;
			const dy = event.clientY - gesture.startY;
			if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
				onSwipe?.(dx < 0 ? 1 : -1);
			}
		}
		delete pointers[event.pointerId];
		if (pointerCount() === 0) resetGesture();
	};

	const onPointerCancel = (event: PointerEvent) => {
		delete pointers[event.pointerId];
		if (pointerCount() === 0) resetGesture();
	};
</script>

<div class="flag-canvas">
	<div
		class="canvas-stage"
		role="img"
		aria-label={label}
		bind:this={host}
		onpointerdown={onPointerDown}
		onpointermove={onPointerMove}
		onpointerup={finishPointer}
		onpointercancel={onPointerCancel}
	>
		{#if webgl === true}
			<Canvas
				toneMapping={NoToneMapping}
				colorSpace={SRGBColorSpace}
				dpr={[1, 2]}
				renderMode="on-demand"
				shadows={false}
				{createRenderer}
			>
				{#key flag.id}
					<Scene
						{flag}
						{player}
						{showLabels}
						{showGuides}
						{showGhost}
						{autoZoom}
						{theme}
						{zoom}
						{pan}
						{instantCamera}
						{highlightId}
						{highlightLabel}
						{onPointHover}
						{onPointSelect}
						bind:pixelToWorld
					/>
				{/key}
			</Canvas>
		{:else}
			<div class="fallback-visual">
				<img class="fallback-image" src={fallbackSrc} alt="" draggable="false" />
			</div>
		{/if}
	</div>

	{#if webgl === false}
		<div class="webgl-notice" role="status">
			<strong>{strings.webgl.title}</strong>
			<span>{strings.webgl.body}</span>
		</div>
	{/if}
</div>

<style>
	.flag-canvas {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 200px;
	}

	.canvas-stage {
		width: 100%;
		height: 100%;
		touch-action: none;
	}

	.fallback-visual {
		width: 100%;
		height: 100%;
		display: grid;
		place-items: center;
	}

	.fallback-image {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.webgl-notice {
		position: absolute;
		left: 50%;
		bottom: 12px;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		gap: 2px;
		width: min(92%, 460px);
		padding: 10px 14px;
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		background: var(--surface);
		color: var(--ink);
		font-size: 12.5px;
		line-height: 1.45;
		box-shadow: var(--shadow);
	}

	.webgl-notice strong {
		font-size: 13px;
		font-weight: 600;
	}
</style>
