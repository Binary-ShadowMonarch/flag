<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { fromStore } from 'svelte/store';
	import type { OrthographicCamera } from 'three';
	import type { Box } from '../geometry/primitives';
	import {
		computeView,
		easeInOutCubic,
		lerpView,
		viewsEqual,
		zoomPanView,
		type View
	} from './camera';

	let {
		box,
		reducedMotion = false,
		zoom = 1,
		pan = { x: 0, y: 0 },
		instantCamera = false,
		pixelToWorld = $bindable(0)
	}: {
		box: Box;
		reducedMotion?: boolean;
		zoom?: number;
		pan?: { x: number; y: number };
		instantCamera?: boolean;
		pixelToWorld?: number;
	} = $props();

	const ZOOM_MS = 520;

	const { size, invalidate } = useThrelte();
	const dims = fromStore(size);

	const target = $derived(
		zoomPanView(computeView(box, dims.current.width, dims.current.height), zoom, pan)
	);

	let cam = $state<OrthographicCamera>();

	let current: View | null = null;
	let from: View = { centerX: 0, centerY: 0, viewWidth: 1, viewHeight: 1 };
	let goal: View | null = null;
	let elapsedMs = 0;
	let lastWidth = 0;
	let lastHeight = 0;
	let zooming = $state(false);

	const applyView = (view: View, width: number, height: number) => {
		if (!cam || width <= 0 || height <= 0) return;
		cam.left = -view.viewWidth / 2;
		cam.right = view.viewWidth / 2;
		cam.top = view.viewHeight / 2;
		cam.bottom = -view.viewHeight / 2;
		cam.zoom = 1;
		cam.position.set(view.centerX, view.centerY, 10);
		cam.updateProjectionMatrix();
		cam.updateMatrixWorld();
		pixelToWorld = view.viewHeight / height;
		invalidate();
	};

	$effect(() => {
		const next = target;
		const width = dims.current.width;
		const height = dims.current.height;
		const reduced = reducedMotion || instantCamera;
		if (!cam || width <= 0 || height <= 0) return;

		// Resize snapping keeps the drawing responsive while the window is dragged.
		const sizeChanged = width !== lastWidth || height !== lastHeight;
		lastWidth = width;
		lastHeight = height;

		if (!current || reduced || sizeChanged || viewsEqual(current, next)) {
			current = { ...next };
			goal = current;
			zooming = false;
			applyView(current, width, height);
			return;
		}

		from = { ...current };
		goal = { ...next };
		elapsedMs = 0;
		zooming = true;
		applyView(from, width, height);
	});

	useTask(
		(delta) => {
			if (!zooming || !current || !goal || !cam) return;
			const width = dims.current.width;
			const height = dims.current.height;
			if (width <= 0 || height <= 0) return;
			elapsedMs += Math.min(0.25, Math.max(0, delta)) * 1000;
			const t = Math.min(1, elapsedMs / ZOOM_MS);
			current = lerpView(from, goal, easeInOutCubic(t));
			applyView(current, width, height);
			if (t >= 1) {
				current = { ...goal };
				zooming = false;
			}
		},
		{ running: () => zooming }
	);
</script>

<T.OrthographicCamera
	bind:ref={cam}
	makeDefault
	manual
	near={0.1}
	far={100}
	left={-1}
	right={1}
	top={1}
	bottom={-1}
	position={[0, 0, 10]}
/>
