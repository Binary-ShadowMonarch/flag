<script lang="ts">
	import { Canvas, T } from '@threlte/core';
	import { NoToneMapping } from 'three';
</script>

<div class="h-full w-full">
	<Canvas toneMapping={NoToneMapping} dpr={1}>
		<T.OrthographicCamera
			makeDefault
			manual
			left={-1}
			right={1}
			top={1}
			bottom={-1}
			near={0.1}
			far={10}
			position={[0, 0, 5]}
		/>
		<T.Mesh>
			<T.PlaneGeometry args={[1, 1]} />
			<T.MeshBasicMaterial color="#DC143C" toneMapped={false} />
		</T.Mesh>
	</Canvas>
</div>
