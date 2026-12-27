<script lang="ts">
	import { T } from '@threlte/core';
	import Text from '@threlte/extras/text';
	import type { DisplayItem } from '../player/types-public';
	import type { RenderColors } from './colors';
	import { labelColor, pointColor } from './colors';
	import {
		LABEL_FONT_PX,
		LABEL_ORDER,
		LABEL_PIXELS,
		LABEL_Z,
		POINT_ORDER,
		POINT_Z,
		pointRadius
	} from './geometry';

	let {
		item,
		colors,
		pixelToWorld,
		showLabel = true,
		labelFont = '/fonts/NotoSans-Medium.ttf'
	}: {
		item: DisplayItem;
		colors: RenderColors;
		pixelToWorld: number;
		showLabel?: boolean;
		labelFont?: string;
	} = $props();

	const shape = $derived(item.shape as Extract<DisplayItem['shape'], { kind: 'point' }>);

	const dirVector = $derived.by(() => {
		const dir = shape.labelDir;
		const x = dir.includes('e') ? 1 : dir.includes('w') ? -1 : 0;
		const y = dir.includes('n') ? 1 : dir.includes('s') ? -1 : 0;
		if (x === 0 && y === 0) return { x: 0, y: 1 };
		const len = Math.hypot(x, y);
		return { x: x / len, y: y / len };
	});

	const offset = $derived(LABEL_PIXELS * pixelToWorld);
	const labelSize = $derived(LABEL_FONT_PX * pixelToWorld);
	const radius = $derived(pointRadius(pixelToWorld));
	const anchorX = $derived(dirVector.x > 0.2 ? 'left' : dirVector.x < -0.2 ? 'right' : 'center');
	const anchorY = $derived(dirVector.y > 0.2 ? 'bottom' : dirVector.y < -0.2 ? 'top' : 'middle');
	const labelPosition = $derived([
		shape.at.x + dirVector.x * offset,
		shape.at.y + dirVector.y * offset,
		LABEL_Z
	] as [number, number, number]);
	const labelOpacity = $derived(item.opacity * item.labelOpacity);
	const showLabelNow = $derived(showLabel && labelOpacity > 0.01);
	const scale = $derived(Math.max(0.0001, item.progress));
</script>

<T.Mesh
	position={[shape.at.x, shape.at.y, POINT_Z]}
	{scale}
	renderOrder={POINT_ORDER}
	frustumCulled={false}
>
	<T.CircleGeometry args={[radius, 16]} />
	<T.MeshBasicMaterial
		color={pointColor(item, colors)}
		toneMapped={false}
		transparent
		opacity={item.opacity}
		depthTest={false}
		depthWrite={false}
	/>
</T.Mesh>

{#if showLabelNow}
	<Text
		text={shape.label}
		font={labelFont}
		fontSize={labelSize}
		position={labelPosition}
		{anchorX}
		{anchorY}
		color={labelColor(item, colors)}
		fillOpacity={labelOpacity}
		outlineWidth="12%"
		outlineColor={colors.paper}
		outlineOpacity={labelOpacity}
		renderOrder={LABEL_ORDER}
		depthOffset={-1}
	/>
{/if}
