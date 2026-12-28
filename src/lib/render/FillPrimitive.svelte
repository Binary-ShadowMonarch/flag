<script lang="ts">
	import { untrack } from 'svelte';
	import { useThrelte } from '@threlte/core';
	import {
		DoubleSide,
		Mesh,
		MeshBasicMaterial,
		Path as ThreePath,
		Shape as ThreeShape,
		ShapeGeometry,
		Vector2
	} from 'three';
	import type { DisplayItem } from '../player/types-public';
	import type { Shape } from '../flags/types';
	import { samplePath } from '../geometry/primitives';
	import type { RenderColors } from './colors';
	import { fillColor } from './colors';
	import { fillLayer } from './geometry';

	let { item, colors }: { item: DisplayItem; colors: RenderColors } = $props();

	const { scene, invalidate } = useThrelte();

	const fillShape = untrack(() => item.shape as Extract<Shape, { kind: 'fill' }>);

	let mesh = $state.raw<Mesh>();
	let material = $state.raw<MeshBasicMaterial>();

	// Create and attach the mesh only while the component is mounted, so its
	// lifetime matches the effect cleanup exactly.
	$effect(() => {
		const shape = new ThreeShape(samplePath(fillShape.path).map((p) => new Vector2(p.x, p.y)));
		for (const hole of fillShape.holes ?? []) {
			shape.holes.push(new ThreePath(samplePath(hole).map((p) => new Vector2(p.x, p.y))));
		}
		const geometry = new ShapeGeometry(shape);
		const nextMaterial = new MeshBasicMaterial({
			color: 0xffffff,
			toneMapped: false,
			transparent: true,
			depthTest: false,
			depthWrite: false,
			side: DoubleSide
		});
		const nextMesh = new Mesh(geometry, nextMaterial);
		nextMesh.name = untrack(() => item.id);
		nextMesh.frustumCulled = false;
		scene.add(nextMesh);
		mesh = nextMesh;
		material = nextMaterial;
		invalidate();

		return () => {
			scene.remove(nextMesh);
			geometry.dispose();
			nextMaterial.dispose();
			mesh = undefined;
			material = undefined;
			invalidate();
		};
	});

	$effect(() => {
		const currentMesh = mesh;
		const currentMaterial = material;
		if (!currentMesh || !currentMaterial) return;
		const layer = fillLayer(fillShape.layer);
		currentMaterial.color.set(fillColor(fillShape.color, colors, item.tinted));
		currentMaterial.opacity = item.opacity * item.progress;
		currentMesh.renderOrder = layer.renderOrder;
		currentMesh.position.z = layer.z;
		invalidate();
	});
</script>
