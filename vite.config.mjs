import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
	publicDir: false,
	build: {
		lib: {
			entry: resolve(__dirname, 'src/main.js'),
			fileName: format => `main.${'es' === format ? 'esm' : format}.js`,
			formats: ['es', 'cjs'],
		},
		rollupOptions: {
			output: {
				exports: 'named',
			},
		},
		outDir: './dist',
		minify: true,
	},
});
