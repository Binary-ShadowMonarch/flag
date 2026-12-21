<script lang="ts">
	import { T, useThrelte } from '@threlte/core';
	import { fromStore } from 'svelte/store';
	import type { OrthographicCamera } from 'three';
	import type { Box } from '../geometry/primitives';
	import { computeView } from './camera';

	let {
		box,
		pixelToWorld = $bindable(0)
	}: {
		box: Box;
		pixelToWorld?: number;
	} = $props();

	const { size, invalidate } = useThrelte();
	const dims = fromStore(size);

	const view = $derived(computeView(box, dims.current.width, dims.current.height));

	let cam = $state<OrthographicCamera>();

	$effect(() => {
		const v = view;
		const width = dims.current.width;
		const height = dims.current.height;
		if (!cam || width <= 0 || height <= 0) return;
		cam.left = -v.viewWidth / 2;
		cam.right = v.viewWidth / 2;
		cam.top = v.viewHeight / 2;
		cam.bottom = -v.viewHeight / 2;
		cam.zoom = 1;
		cam.position.set(v.centerX, v.centerY, 10);
		cam.updateProjectionMatrix();
		cam.updateMatrixWorld();
		pixelToWorld = v.viewHeight / height;
		invalidate();
	});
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
