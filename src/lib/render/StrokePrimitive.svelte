<script lang="ts">
	import { untrack } from 'svelte';
	import { fromStore } from 'svelte/store';
	import { useThrelte } from '@threlte/core';
	import Text from '@threlte/extras/text';
	import { Line2 } from 'three/addons/lines/Line2.js';
	import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
	import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
	import type { DisplayItem } from '../player/types-public';
	import type { RenderColors } from './colors';
	import { mixHex, strokeColor, strokeWidth } from './colors';
	import {
		LABEL_ORDER,
		LABEL_Z,
		STROKE_ORDER,
		STROKE_Z,
		dimensionLayout,
		flattenPoints,
		strokePolyline,
		type StrokeShape
	} from './geometry';
	import { labelColor } from './colors';

	let {
		item,
		colors,
		casing = false,
		pixelToWorld = 0.002,
		showLabel = true,
		labelFont = '/fonts/NotoSans-Medium.ttf'
	}: {
		item: DisplayItem;
		colors: RenderColors;
		casing?: boolean;
		pixelToWorld?: number;
		showLabel?: boolean;
		labelFont?: string;
	} = $props();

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
		// Blend toward paper instead of using alpha: overlapping line pieces no longer stack.
		currentMaterial.color.set(mixHex(strokeColor(item, colors), colors.paper, item.opacity));
		currentMaterial.linewidth = strokeWidth(item);
		currentMaterial.opacity = 1;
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

	const dimensionLabel = $derived.by(() => {
		if (item.shape.kind !== 'dimension') return null;
		const layout = dimensionLayout(item.shape);
		const opacity = item.opacity * item.labelOpacity;
		if (opacity <= 0.01) return null;
		return { text: item.shape.label, at: layout.labelAt, opacity };
	});

	const dimensionLabelSize = $derived(12 * pixelToWorld);
	// A paper-coloured casing keeps a guide readable on a field of its own colour.
	$effect(() => {
		const main = line;
		if (!casing || !main) return;
		const casingMaterial = new LineMaterial({
			color: colors.paper,
			linewidth: strokeWidth(item) + 3,
			worldUnits: false,
			transparent: true,
			depthTest: false,
			depthWrite: false
		});
		casingMaterial.resolution.set(
			Math.max(1, dims.current.width),
			Math.max(1, dims.current.height)
		);
		void item.progress;
		const under = new Line2(main.geometry, casingMaterial);
		under.frustumCulled = false;
		under.renderOrder = STROKE_ORDER - 1;
		under.position.z = STROKE_Z - 0.001;
		under.visible = main.visible;
		scene.add(under);
		invalidate();
		return () => {
			scene.remove(under);
			casingMaterial.dispose();
			invalidate();
		};
	});
</script>

{#if dimensionLabel && showLabel}
	<Text
		text={dimensionLabel.text}
		font={labelFont}
		fontSize={dimensionLabelSize}
		position={[dimensionLabel.at.x, dimensionLabel.at.y, LABEL_Z]}
		anchorX="center"
		anchorY="bottom"
		color={labelColor(item, colors)}
		fillOpacity={dimensionLabel.opacity}
		outlineWidth="12%"
		outlineColor={colors.paper}
		outlineOpacity={dimensionLabel.opacity}
		renderOrder={LABEL_ORDER}
		depthOffset={-1}
	/>
{/if}
