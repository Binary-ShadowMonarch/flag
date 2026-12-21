<script lang="ts">
	import { untrack } from 'svelte';
	import { fromStore } from 'svelte/store';
	import { useThrelte } from '@threlte/core';
	import { Line2 } from 'three/addons/lines/Line2.js';
	import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
	import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
	import type { DisplayItem } from '../player/types-public';
	import type { RenderColors } from './colors';
	import { strokeColor, strokeWidth } from './colors';
	import { STROKE_ORDER, STROKE_Z, flattenPoints, strokePolyline } from './geometry';
	import type { Shape } from '../flags/types';

	type StrokeShape = Extract<Shape, { kind: 'segment' | 'arc' | 'circle' }>;

	let { item, colors }: { item: DisplayItem; colors: RenderColors } = $props();

	const { scene, invalidate, size } = useThrelte();
	const dims = fromStore(size);

	let line = $state.raw<Line2>();
	let material = $state.raw<LineMaterial>();

	$effect(() => {
		const nextMaterial = new LineMaterial({
			color: 0x2a2520,
			linewidth: 2,
			worldUnits: false,
			transparent: true,
			depthTest: false,
			depthWrite: false
		});
		const nextLine = new Line2(new LineGeometry(), nextMaterial);
		nextLine.name = untrack(() => item.id);
		nextLine.frustumCulled = false;
		nextLine.renderOrder = STROKE_ORDER;
		nextLine.position.z = STROKE_Z;
		scene.add(nextLine);
		line = nextLine;
		material = nextMaterial;
		invalidate();

		return () => {
			scene.remove(nextLine);
			nextLine.geometry?.dispose();
			nextMaterial.dispose();
			line = undefined;
			material = undefined;
			invalidate();
		};
	});

	$effect(() => {
		const currentMaterial = material;
		if (!currentMaterial) return;
		currentMaterial.color.set(strokeColor(item, colors));
		currentMaterial.linewidth = strokeWidth(item);
		currentMaterial.opacity = item.opacity;
		currentMaterial.resolution.set(
			Math.max(1, dims.current.width),
			Math.max(1, dims.current.height)
		);
		currentMaterial.needsUpdate = true;
		invalidate();
	});

	let lastGeometryKey = '';

	$effect(() => {
		const currentLine = line;
		if (!currentLine) return;
		const key = `${item.id}:${item.progress.toFixed(4)}`;
		if (key === lastGeometryKey) return;
		lastGeometryKey = key;
		const points = strokePolyline(item.shape as StrokeShape, item.progress);
		if (points.length < 2) {
			currentLine.visible = false;
			invalidate();
			return;
		}
		const nextGeometry = new LineGeometry();
		nextGeometry.setPositions(flattenPoints(points));
		const previous = currentLine.geometry;
		currentLine.geometry = nextGeometry;
		if (previous) previous.dispose();
		currentLine.visible = true;
		currentLine.computeLineDistances();
		invalidate();
	});
</script>
