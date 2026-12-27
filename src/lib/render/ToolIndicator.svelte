<script lang="ts">
	import { T, useThrelte } from '@threlte/core';
	import type { DisplayItem } from '../player/types-public';
	import type { RenderColors } from './colors';
	import { strokePolyline, type StrokeShape } from './geometry';

	let {
		item,
		colors,
		pixelToWorld
	}: {
		item: DisplayItem | undefined;
		colors: RenderColors;
		pixelToWorld: number;
	} = $props();

	const { invalidate } = useThrelte();

	const GLOW_PX = 10;
	const TIP_PX = 3.3;
	const ARM_PX = 1.6;
	const ARM_Z = 0.045;
	const TIP_Z = 0.07;

	const shape = $derived.by((): StrokeShape | undefined => {
		if (!item) return undefined;
		if (
			item.shape.kind !== 'segment' &&
			item.shape.kind !== 'arc' &&
			item.shape.kind !== 'circle'
		) {
			return undefined;
		}
		return item.shape;
	});

	const active = $derived(
		item && shape && item.progress > 0 && item.progress < 1 ? item : undefined
	);

	const tip = $derived.by(() => {
		if (!active || !shape) return null;
		const points = strokePolyline(shape, active.progress);
		return points.length > 0 ? points[points.length - 1] : null;
	});

	const arm = $derived.by(() => {
		if (!tip || !shape || (shape.kind !== 'arc' && shape.kind !== 'circle')) return null;
		const dx = tip.x - shape.c.x;
		const dy = tip.y - shape.c.y;
		const length = Math.hypot(dx, dy);
		if (length < 1e-6) return null;
		return {
			x: (shape.c.x + tip.x) / 2,
			y: (shape.c.y + tip.y) / 2,
			length,
			angle: Math.atan2(dy, dx)
		};
	});

	const glowScale = $derived(Math.max(0.0001, GLOW_PX * pixelToWorld));
	const tipScale = $derived(Math.max(0.0001, TIP_PX * pixelToWorld));
	const armWidth = $derived(Math.max(0.0001, ARM_PX * pixelToWorld));
	const opacity = $derived(active?.opacity ?? 0);

	$effect(() => {
		void active;
		void colors;
		void glowScale;
		void tipScale;
		void armWidth;
		void tip;
		void arm;
		invalidate();
	});
</script>

{#if tip}
	<T.Mesh position={[tip.x, tip.y, TIP_Z]} scale={glowScale} renderOrder={64} frustumCulled={false}>
		<T.CircleGeometry args={[1, 24]} />
		<T.MeshBasicMaterial
			color={colors.accent}
			toneMapped={false}
			transparent
			opacity={0.24 * opacity}
			depthTest={false}
			depthWrite={false}
		/>
	</T.Mesh>

	<T.Mesh position={[tip.x, tip.y, TIP_Z]} scale={tipScale} renderOrder={65} frustumCulled={false}>
		<T.CircleGeometry args={[1, 20]} />
		<T.MeshBasicMaterial
			color={colors.accent}
			toneMapped={false}
			transparent
			{opacity}
			depthTest={false}
			depthWrite={false}
		/>
	</T.Mesh>

	{#if arm}
		<T.Mesh
			position={[arm.x, arm.y, ARM_Z]}
			rotation={[0, 0, arm.angle]}
			scale={[arm.length, armWidth, 1]}
			renderOrder={45}
			frustumCulled={false}
		>
			<T.PlaneGeometry args={[1, 1]} />
			<T.MeshBasicMaterial
				color={colors.accent}
				toneMapped={false}
				transparent
				opacity={0.5 * opacity}
				depthTest={false}
				depthWrite={false}
			/>
		</T.Mesh>
	{/if}
{/if}
