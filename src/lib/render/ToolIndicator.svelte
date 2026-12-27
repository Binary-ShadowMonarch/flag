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
	const HINGE_PX = 6.5;
	const RULER_EDGE_PX = 12;
	const RULER_TICK_PX = 4.5;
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

	// Compass: one leg follows the radius to the pencil tip, the other swings
	// open slightly with progress while a hinge sits at the centre.
	const compass = $derived.by(() => {
		if (!tip || !shape || !active || (shape.kind !== 'arc' && shape.kind !== 'circle')) {
			return null;
		}
		const dx = tip.x - shape.c.x;
		const dy = tip.y - shape.c.y;
		const radius = Math.hypot(dx, dy);
		if (radius < 1e-6) return null;
		const angle = Math.atan2(dy, dx);
		const swing = Math.min(1, active.progress / 0.3);
		const spread = 0.1 + 0.28 * swing;
		const secondAngle = angle + spread;
		const secondLength = radius * 0.82;
		return {
			center: shape.c,
			angle,
			length: radius,
			secondAngle,
			secondLength,
			secondMid: {
				x: shape.c.x + Math.cos(secondAngle) * secondLength * 0.5,
				y: shape.c.y + Math.sin(secondAngle) * secondLength * 0.5
			}
		};
	});

	// Ruler: a short marked bar trailing the pen tip along the active segment.
	const ruler = $derived.by(() => {
		if (!tip || !shape || !active || shape.kind !== 'segment') return null;
		const dx = shape.b.x - shape.a.x;
		const dy = shape.b.y - shape.a.y;
		const total = Math.hypot(dx, dy);
		if (total < 1e-6) return null;
		const ux = dx / total;
		const uy = dy / total;
		const length = Math.min(total * 0.65, 150 * pixelToWorld);
		if (length <= 0) return null;
		const end = tip;
		const start = { x: end.x - ux * length, y: end.y - uy * length };
		const angle = Math.atan2(dy, dx);
		const ticks: Array<{ x: number; y: number; size: number }> = [];
		for (let i = 1; i <= 4; i++) {
			const t = i / 5;
			ticks.push({
				x: start.x + ux * length * t,
				y: start.y + uy * length * t,
				size: (i % 2 === 0 ? RULER_TICK_PX * 1.5 : RULER_TICK_PX) * pixelToWorld
			});
		}
		return {
			x: (start.x + end.x) / 2,
			y: (start.y + end.y) / 2,
			length,
			angle,
			ticks
		};
	});

	const glowScale = $derived(Math.max(0.0001, GLOW_PX * pixelToWorld));
	const tipScale = $derived(Math.max(0.0001, TIP_PX * pixelToWorld));
	const armWidth = $derived(Math.max(0.0001, ARM_PX * pixelToWorld));
	const hingeScale = $derived(Math.max(0.0001, HINGE_PX * pixelToWorld));
	const rulerEdge = $derived(Math.max(0.0001, RULER_EDGE_PX * pixelToWorld));
	const opacity = $derived(active?.opacity ?? 0);

	$effect(() => {
		void active;
		void colors;
		void glowScale;
		void tipScale;
		void armWidth;
		void tip;
		void compass;
		void ruler;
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

	{#if compass}
		<T.Mesh
			position={[compass.center.x, compass.center.y, ARM_Z]}
			scale={hingeScale}
			renderOrder={44}
			frustumCulled={false}
		>
			<T.CircleGeometry args={[1, 18]} />
			<T.MeshBasicMaterial
				color={colors.accent}
				toneMapped={false}
				transparent
				opacity={0.5 * opacity}
				depthTest={false}
				depthWrite={false}
			/>
		</T.Mesh>
		<T.Mesh
			position={[(compass.center.x + tip.x) / 2, (compass.center.y + tip.y) / 2, ARM_Z]}
			rotation={[0, 0, compass.angle]}
			scale={[compass.length, armWidth, 1]}
			renderOrder={45}
			frustumCulled={false}
		>
			<T.PlaneGeometry args={[1, 1]} />
			<T.MeshBasicMaterial
				color={colors.accent}
				toneMapped={false}
				transparent
				opacity={0.55 * opacity}
				depthTest={false}
				depthWrite={false}
			/>
		</T.Mesh>
		<T.Mesh
			position={[compass.secondMid.x, compass.secondMid.y, ARM_Z]}
			rotation={[0, 0, compass.secondAngle]}
			scale={[compass.secondLength, armWidth * 0.8, 1]}
			renderOrder={45}
			frustumCulled={false}
		>
			<T.PlaneGeometry args={[1, 1]} />
			<T.MeshBasicMaterial
				color={colors.accent}
				toneMapped={false}
				transparent
				opacity={0.32 * opacity}
				depthTest={false}
				depthWrite={false}
			/>
		</T.Mesh>
	{/if}

	{#if ruler}
		<T.Mesh
			position={[ruler.x, ruler.y, ARM_Z]}
			rotation={[0, 0, ruler.angle]}
			scale={[ruler.length, rulerEdge, 1]}
			renderOrder={44}
			frustumCulled={false}
		>
			<T.PlaneGeometry args={[1, 1]} />
			<T.MeshBasicMaterial
				color={colors.accent}
				toneMapped={false}
				transparent
				opacity={0.18 * opacity}
				depthTest={false}
				depthWrite={false}
			/>
		</T.Mesh>
		{#each ruler.ticks as tick, index (index)}
			<T.Mesh
				position={[tick.x, tick.y, ARM_Z + 0.001]}
				rotation={[0, 0, ruler.angle]}
				scale={[armWidth * 0.8, tick.size, 1]}
				renderOrder={45}
				frustumCulled={false}
			>
				<T.PlaneGeometry args={[1, 1]} />
				<T.MeshBasicMaterial
					color={colors.accent}
					toneMapped={false}
					transparent
					opacity={0.55 * opacity}
					depthTest={false}
					depthWrite={false}
				/>
			</T.Mesh>
		{/each}
	{/if}
{/if}
