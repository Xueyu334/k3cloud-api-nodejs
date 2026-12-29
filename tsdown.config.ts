import { defineConfig } from 'tsdown';

export default defineConfig({
    entry: ['src/index.ts'],
    format: ['esm'],
    platform: 'node',
    target: 'node18',
    outDir: 'dist',
    fixedExtension: false,
    dts: { sourcemap: true },
    sourcemap: true,
    clean: true,
});