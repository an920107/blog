import { sentrySvelteKit } from '@sentry/sveltekit/vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import adapter from '@sveltejs/adapter-bun';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

// eslint-disable-next-line no-restricted-imports
import packageJson from './package.json' with { type: 'json' };

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const sentryProjects = ['blog-frontend', 'blog-beta-frontend'];
	const { version } = packageJson;

	return {
		plugins: [
			sentrySvelteKit(),
			...sentryProjects.map((project) =>
				sentryVitePlugin({
					org: 'squidspirit',
					project,
					authToken: env.SENTRY_AUTH_TOKEN,
					release: {
						name: version,
					},
				})
			),
			tailwindcss(),
			sveltekit({
				preprocess: vitePreprocess(),
				adapter: adapter(),
			}),
		],
		define: {
			'App.__VERSION__': JSON.stringify(version),
		},
		server: {
			proxy: {
				'/api': {
					target: 'http://127.0.0.1:8080',
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/api/, ''),
				},
			},
		},
	};
});
