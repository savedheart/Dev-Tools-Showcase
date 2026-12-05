import { defineConfig } from 'vite';
import { ViteEjsPlugin } from 'vite-plugin-ejs';
import { resolve } from 'node:path';

export default defineConfig({
    base: './',
    plugins: [ViteEjsPlugin({}, { ejs: { root: resolve(import.meta.dirname, 'src/partials') } })],
    build: {
        rollupOptions: {
            input: {
                home: resolve(import.meta.dirname, 'index.html'),
                tools: resolve(import.meta.dirname, 'tools.html'),
                about: resolve(import.meta.dirname, 'about.html')
            }
        }
    }
});
