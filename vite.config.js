
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [react()],

    base: './',

    build: {
        outDir: 'build',
        emptyOutDir: true,

        rollupOptions: {
            input: {
                admin: resolve(rootDir, 'src/admin/index.jsx'),
                frontend: resolve(rootDir, 'src/frontend/index.jsx'),
            },

            output: {
                entryFileNames: '[name].js',

                assetFileNames: (assetInfo) => {
                    if (assetInfo.name?.endsWith('.css')) {
                        if (assetInfo.name.includes('frontend')) {
                            return 'frontend.css';
                        }

                        return 'admin.css';
                    }

                    return 'assets/[name]-[hash][extname]';
                },
            },
        },
    },
});
