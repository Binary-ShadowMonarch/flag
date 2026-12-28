import { fileURLToPath } from 'node:url';
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	resolve: {
		alias: {
			// Import only the Text component; the package barrel re-exports GLTF
			// helpers that drag Draco and Basis decoder assets into the build.
			'@threlte/extras/text': fileURLToPath(
				new URL('./node_modules/@threlte/extras/dist/components/Text/Text.svelte', import.meta.url)
			)
		}
	},
	plugins: [
		svelteDevtools(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter({ fallback: '200.html' })
		})
	],
	ssr: {
		// @threlte/extras' barrel re-exports PerfMonitor -> three-perf, whose
		// troika-* dependencies resolve to CJS/UMD entries under Node and trigger
		// a `require('three')` deprecation warning in dev. Bundling them for SSR
		// forces Vite to resolve their ESM builds instead.
		noExternal: ['three-perf', /^troika-/]
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright({
							launchOptions: {
								args: [
									'--no-sandbox',
									'--use-gl=swiftshader',
									'--enable-webgl',
									'--ignore-gpu-blocklist',
									'--disable-dev-shm-usage'
								]
							}
						}),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},

			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	},
	devtools: { apply: 'serve', clientAuth: true }
});
