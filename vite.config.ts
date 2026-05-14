import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
            '@domains': path.resolve(__dirname, 'resources/js/domains'),
            '@ui': path.resolve(__dirname, 'resources/js/components/ui'),
        },
    },
    server: {
        host: '127.0.0.1',
        hmr: {
            host: '127.0.0.1',
        },
    },
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        inertia(),
        tailwindcss(),
        react(),
        wayfinder({
            formVariants: true,
        }),
    ],
    optimizeDeps: {
        include: ['react', 'react-dom', '@inertiajs/react', 'zod'],
    },
    build: {
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('@inertiajs/react')) {
                        return 'inertia';
                    }

                    if (
                        id.includes('flowbite') ||
                        id.includes('flowbite-react') ||
                        id.includes('lucide-react')
                    ) {
                        return 'ui';
                    }

                    if (id.includes('/zod/')) {
                        return 'validation';
                    }

                    return undefined;
                },
            },
        },
    },
});
